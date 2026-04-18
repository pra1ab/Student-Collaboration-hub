package com.sch.backend.security.oauth2;

import com.sch.backend.entity.Role;
import com.sch.backend.entity.User;
import com.sch.backend.entity.User.AuthProvider;
import com.sch.backend.exception.OAuth2AuthenticationProcessingException;
import com.sch.backend.repository.RoleRepository;
import com.sch.backend.repository.UserRepository;
import com.sch.backend.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.InternalAuthenticationServiceException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;


@Service
@RequiredArgsConstructor
@Slf4j
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest oAuth2UserRequest) throws OAuth2AuthenticationException {
        OAuth2User oAuth2User = super.loadUser(oAuth2UserRequest);

        try {
            return processOAuth2User(oAuth2UserRequest, oAuth2User);
        } catch (AuthenticationException ex) {
            throw ex;
        } catch (Exception ex) {
            log.error("Error processing OAuth2 user", ex);
            throw new InternalAuthenticationServiceException(ex.getMessage(), ex.getCause());
        }
    }

    private OAuth2User processOAuth2User(OAuth2UserRequest oAuth2UserRequest, OAuth2User oAuth2User) {
        String registrationId = oAuth2UserRequest.getClientRegistration().getRegistrationId();
        OAuth2UserInfo oAuth2UserInfo = OAuth2UserInfoFactory.getOAuth2UserInfo(registrationId, oAuth2User.getAttributes());

        if (!StringUtils.hasText(oAuth2UserInfo.getEmail())) {
            throw new OAuth2AuthenticationProcessingException("Email not found from OAuth2 provider");
        }

        Optional<User> userOptional = userRepository.findByEmail(oAuth2UserInfo.getEmail());
        User user;

        if (userOptional.isPresent()) {
            user = userOptional.get();
            
            // If user exists with different provider, allow linking or throw error
            if (user.getProvider() != null && user.getProvider() != AuthProvider.LOCAL && 
                !user.getProvider().equals(AuthProvider.valueOf(registrationId.toUpperCase()))) {
                throw new OAuth2AuthenticationProcessingException(
                        "You're signed up with " + user.getProvider() + " account. " +
                        "Please use your " + user.getProvider() + " account to login.");
            }
            
            user = updateExistingUser(user, oAuth2UserInfo, registrationId);
        } else {
            user = registerNewUser(oAuth2UserRequest, oAuth2UserInfo);
        }

        return CustomUserDetails.create(user, oAuth2User.getAttributes());
    }

    private User registerNewUser(OAuth2UserRequest oAuth2UserRequest, OAuth2UserInfo oAuth2UserInfo) {
        String registrationId = oAuth2UserRequest.getClientRegistration().getRegistrationId();
        
        User user = new User();
        user.setProvider(AuthProvider.valueOf(registrationId.toUpperCase()));
        user.setProviderId(oAuth2UserInfo.getId());
        
        // Generate a unique username from email
        String baseUsername = oAuth2UserInfo.getEmail().split("@")[0];
        String username = generateUniqueUsername(baseUsername);
        user.setUsername(username);
        
        user.setEmail(oAuth2UserInfo.getEmail());
        
        // Set a random password for OAuth users (they won't use it, but DB requires it)
        user.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
        
        user.setProfilePicture(oAuth2UserInfo.getImageUrl());
        user.setIsActive(true);
        user.setIsEmailVerified(true); // OAuth2 emails are verified
        user.setIsAccountNonLocked(true);
        user.setLastLoginAt(LocalDateTime.now());
        
        // Parse name
        String name = oAuth2UserInfo.getName();
        if (StringUtils.hasText(name)) {
            String[] nameParts = name.split(" ", 2);
            user.setFirstName(nameParts[0]);
            if (nameParts.length > 1) {
                user.setLastName(nameParts[1]);
            }
        }

        // Default role for OAuth users is STUDENT
        Role studentRole = roleRepository.findByName(Role.RoleType.ROLE_STUDENT)
                .orElseThrow(() -> new OAuth2AuthenticationProcessingException("Default role not found"));
        user.setRole(studentRole);

        log.info("Registering new OAuth2 user: {}", user.getEmail());
        return userRepository.save(user);
    }

    private User updateExistingUser(User existingUser, OAuth2UserInfo oAuth2UserInfo, String registrationId) {
        // Update provider info if user was local
        if (existingUser.getProvider() == null || existingUser.getProvider() == AuthProvider.LOCAL) {
            existingUser.setProvider(AuthProvider.valueOf(registrationId.toUpperCase()));
            existingUser.setProviderId(oAuth2UserInfo.getId());
        }
        
        // Update profile picture if not set
        if (!StringUtils.hasText(existingUser.getProfilePicture())) {
            existingUser.setProfilePicture(oAuth2UserInfo.getImageUrl());
        }
        
        // Mark email as verified
        existingUser.setIsEmailVerified(true);
        existingUser.setLastLoginAt(LocalDateTime.now());
        
        log.info("Updating existing OAuth2 user: {}", existingUser.getEmail());
        return userRepository.save(existingUser);
    }

    private String generateUniqueUsername(String baseUsername) {
        String username = baseUsername;
        int suffix = 1;
        
        while (userRepository.existsByUsername(username)) {
            username = baseUsername + suffix;
            suffix++;
        }
        
        return username;
    }
}
