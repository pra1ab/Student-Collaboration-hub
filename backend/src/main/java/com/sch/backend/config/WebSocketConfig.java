package com.sch.backend.config;

import com.sch.backend.security.CustomUserDetails;
import com.sch.backend.security.CustomUserDetailsService;
import com.sch.backend.security.StompPrincipal;
import com.sch.backend.security.jwt.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.util.StringUtils;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;
import org.springframework.web.socket.server.support.DefaultHandshakeHandler;

import java.security.Principal;
import java.util.Map;

@Configuration
@EnableWebSocketMessageBroker
@Order(Ordered.HIGHEST_PRECEDENCE + 99)
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final JwtUtils jwtUtils;
    private final CustomUserDetailsService userDetailsService;

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
                .setHandshakeHandler(new JwtHandshakeHandler(jwtUtils, userDetailsService))
                .setAllowedOrigins("http://localhost:5173")
                .withSockJS();
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        config.setApplicationDestinationPrefixes("/app");
        config.enableSimpleBroker("/topic");
    }

    /**
     * Sets the Principal for the WebSocket session from JWT token (query param: token).
     */
    private static class JwtHandshakeHandler extends DefaultHandshakeHandler {
        private final JwtUtils jwtUtils;
        private final CustomUserDetailsService userDetailsService;

        JwtHandshakeHandler(JwtUtils jwtUtils, CustomUserDetailsService userDetailsService) {
            this.jwtUtils = jwtUtils;
            this.userDetailsService = userDetailsService;
        }

        @Override
        protected Principal determineUser(org.springframework.http.server.ServerHttpRequest request,
                                         org.springframework.web.socket.WebSocketHandler handler,
                                         Map<String, Object> attributes) {
            String token = null;
            if (request instanceof org.springframework.http.server.ServletServerHttpRequest servletRequest) {
                token = servletRequest.getServletRequest().getParameter("token");
            }
            if (!StringUtils.hasText(token) || !jwtUtils.validateJwtToken(token)) {
                return null;
            }
            String username = jwtUtils.getUsernameFromJwtToken(token);
            String email = jwtUtils.getEmailFromJwtToken(token);
            Long userId = null;
            try { userId = jwtUtils.getUserIdFromJwtToken(token); } catch (Exception ignored) {}
            return new StompPrincipal(username, email != null ? email : username, userId);
        }
    }
}
