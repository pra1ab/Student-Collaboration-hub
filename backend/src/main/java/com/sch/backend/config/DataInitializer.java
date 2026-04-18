package com.sch.backend.config;

import com.sch.backend.entity.ClassCategory;
import com.sch.backend.entity.Role;
import com.sch.backend.entity.User;
import com.sch.backend.entity.Group;
import com.sch.backend.entity.GroupResource;
import com.sch.backend.repository.ClassCategoryRepository;
import com.sch.backend.repository.RoleRepository;
import com.sch.backend.repository.UserRepository;
import com.sch.backend.repository.GroupRepository;
import com.sch.backend.repository.GroupResourceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;


@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final ClassCategoryRepository classCategoryRepository;
    private final GroupRepository groupRepository;
    private final GroupResourceRepository groupResourceRepository;
    private final PasswordEncoder passwordEncoder;

    private static final String SEED_PASSWORD = "password123";

    @Override
    public void run(String... args) throws Exception {
        log.info("Initializing default roles...");

        createRoleIfNotExists(Role.RoleType.ROLE_STUDENT);
        createRoleIfNotExists(Role.RoleType.ROLE_TEACHER);
        createRoleIfNotExists(Role.RoleType.ROLE_ADMIN);

        log.info("Default roles initialized successfully");

        createAdminUserIfNotExists();
        createSeedTeachers();
        createSeedClassCategoriesAndStudents();
        createSeedGroups();
        createSeedGroupResources();
    }

    private void createRoleIfNotExists(Role.RoleType roleType) {
        if (!roleRepository.existsByName(roleType)) {
            Role role = new Role();
            role.setName(roleType);
            roleRepository.save(role);
            log.info("Created role: {}", roleType);
        } else {
            log.debug("Role already exists: {}", roleType);
        }
    }

    private void createAdminUserIfNotExists() {
        String adminEmail = "admin@sch.com";
        String adminUsername = "admin";

        if (!userRepository.existsByEmail(adminEmail)) {
            Role adminRole = roleRepository.findByName(Role.RoleType.ROLE_ADMIN)
                    .orElseThrow(() -> new RuntimeException("Admin role not found"));

            User admin = new User();
            admin.setUsername(adminUsername);
            admin.setEmail(adminEmail);
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setFirstName("System");
            admin.setLastName("Administrator");
            admin.setRole(adminRole);
            admin.setIsActive(true);
            admin.setIsEmailVerified(true);
            admin.setIsAccountNonLocked(true);
            admin.setProvider(User.AuthProvider.LOCAL);

            userRepository.save(admin);
            log.info("Created default admin user: {} ({})", adminUsername, adminEmail);
            log.info("Default admin credentials - Email: {}, Password: admin123", adminEmail);
        } else {
            log.debug("Admin user already exists: {}", adminEmail);
        }
    }

    private void createSeedTeachers() {
        Role teacherRole = roleRepository.findByName(Role.RoleType.ROLE_TEACHER)
                .orElseThrow(() -> new RuntimeException("Teacher role not found"));

        List<TeacherSeed> teachers = List.of(
                new TeacherSeed("teacher1", "teacher1@sch.com", "Jane", "Smith"),
                new TeacherSeed("teacher2", "teacher2@sch.com", "John", "Doe"),
                new TeacherSeed("ms_williams", "ms.williams@sch.com", "Sarah", "Williams")
        );

        for (TeacherSeed t : teachers) {
            if (!userRepository.existsByEmail(t.email)) {
                User u = new User();
                u.setUsername(t.username);
                u.setEmail(t.email);
                u.setPassword(passwordEncoder.encode(SEED_PASSWORD));
                u.setFirstName(t.firstName);
                u.setLastName(t.lastName);
                u.setRole(teacherRole);
                u.setIsActive(true);
                u.setIsEmailVerified(true);
                u.setIsAccountNonLocked(true);
                u.setProvider(User.AuthProvider.LOCAL);
                userRepository.save(u);
                log.info("Created seed teacher: {} ({}), password: {}", t.username, t.email, SEED_PASSWORD);
            }
        }
    }

    private void createSeedClassCategoriesAndStudents() {
        Role studentRole = roleRepository.findByName(Role.RoleType.ROLE_STUDENT)
                .orElseThrow(() -> new RuntimeException("Student role not found"));

        // First teacher owns the seed classes so they can see them
        User seedTeacher = userRepository.findByEmail("teacher1@sch.com").orElse(null);

        // Create class categories if missing (owned by first teacher)
        ClassCategory grade10 = getOrCreateClassCategory("Grade 10", "Grade 10 students", seedTeacher);
        ClassCategory grade11 = getOrCreateClassCategory("Grade 11", "Grade 11 students", seedTeacher);
        ClassCategory cs101 = getOrCreateClassCategory("CS 101", "Introduction to Computer Science", seedTeacher);

        List<StudentSeed> students = List.of(
                new StudentSeed("student1", "student1@sch.com", "Alex", "Brown", List.of(grade10)),
                new StudentSeed("student2", "student2@sch.com", "Emma", "Davis", List.of(grade10)),
                new StudentSeed("student3", "student3@sch.com", "Liam", "Wilson", List.of(grade11)),
                new StudentSeed("student4", "student4@sch.com", "Olivia", "Martinez", List.of(grade11, cs101)),
                new StudentSeed("student5", "student5@sch.com", "Noah", "Taylor", List.of(cs101))
        );

        for (StudentSeed s : students) {
            if (!userRepository.existsByEmail(s.email)) {
                User u = new User();
                u.setUsername(s.username);
                u.setEmail(s.email);
                u.setPassword(passwordEncoder.encode(SEED_PASSWORD));
                    u.setFirstName(s.firstName);
                    u.setLastName(s.lastName);
                    u.setRole(studentRole);
                    u.setIsActive(true);
                    u.setIsEmailVerified(true);
                u.setIsAccountNonLocked(true);
                u.setProvider(User.AuthProvider.LOCAL);
                u.setClassCategories(s.classCategories);
                userRepository.save(u);
                log.info("Created seed student: {} ({}), password: {}", s.username, s.email, SEED_PASSWORD);
            }
        }
    }

    private ClassCategory getOrCreateClassCategory(String name, String description, User createdBy) {
        return classCategoryRepository.findAll().stream()
                .filter(c -> name.equals(c.getName()))
                .findFirst()
                .orElseGet(() -> {
                    ClassCategory c = new ClassCategory();
                    c.setName(name);
                    c.setDescription(description);
                    c.setCreatedBy(createdBy);
                    return classCategoryRepository.save(c);
                });
    }

    private void createSeedGroups() {
        User teacher1 = userRepository.findByEmail("teacher1@sch.com").orElse(null);
        User teacher2 = userRepository.findByEmail("teacher2@sch.com").orElse(null);
        User student1 = userRepository.findByEmail("student1@sch.com").orElse(null);
        User student2 = userRepository.findByEmail("student2@sch.com").orElse(null);
        User student3 = userRepository.findByEmail("student3@sch.com").orElse(null);
        User student4 = userRepository.findByEmail("student4@sch.com").orElse(null);
        User student5 = userRepository.findByEmail("student5@sch.com").orElse(null);

        if (teacher1 != null && groupRepository.count() == 0) {
            // Create Group 1 - Mathematics
            Group group1 = new Group();
            group1.setName("Advanced Mathematics");
            group1.setDescription("Study group for advanced mathematics topics including calculus, linear algebra, and discrete mathematics");
            group1.setTeacher(teacher1);
            group1.setIsActive(true);
            group1 = groupRepository.save(group1);
            
            // Add students to group 1
            if (student1 != null) group1.getStudents().add(student1);
            if (student2 != null) group1.getStudents().add(student2);
            if (student4 != null) group1.getStudents().add(student4);
            groupRepository.save(group1);
            log.info("Created seed group: {}", group1.getName());

            // Create Group 2 - Physics
            Group group2 = new Group();
            group2.setName("Physics Lab");
            group2.setDescription("Collaborative learning group for experimental physics and laboratory practicals");
            group2.setTeacher(teacher2 != null ? teacher2 : teacher1);
            group2.setIsActive(true);
            group2 = groupRepository.save(group2);
            
            // Add students to group 2
            if (student3 != null) group2.getStudents().add(student3);
            if (student4 != null) group2.getStudents().add(student4);
            if (student5 != null) group2.getStudents().add(student5);
            groupRepository.save(group2);
            log.info("Created seed group: {}", group2.getName());

            // Create Group 3 - Programming
            Group group3 = new Group();
            group3.setName("Web Development");
            group3.setDescription("Project-based learning for modern web development skills");
            group3.setTeacher(teacher1);
            group3.setIsActive(true);
            group3 = groupRepository.save(group3);
            
            // Add students to group 3
            if (student2 != null) group3.getStudents().add(student2);
            if (student5 != null) group3.getStudents().add(student5);
            groupRepository.save(group3);
            log.info("Created seed group: {}", group3.getName());
        }
    }

    private void createSeedGroupResources() {
        List<Group> groups = groupRepository.findByIsActiveTrue();
        User teacher1 = userRepository.findByEmail("teacher1@sch.com").orElse(null);

        if (!groups.isEmpty() && teacher1 != null && groupResourceRepository.count() == 0) {
            Group group1 = groups.get(0); // Advanced Mathematics

            // Resource 1
            GroupResource resource1 = new GroupResource();
            resource1.setTitle("Calculus Fundamentals");
            resource1.setDescription("Comprehensive guide to limits, derivatives, and integrals");
            resource1.setFileUrl("uploads/resources/calculus-guide.pdf");
            resource1.setFileType("pdf");
            resource1.setGroup(group1);
            resource1.setUploadedBy(teacher1);
            resource1.setIsActive(true);
            groupResourceRepository.save(resource1);
            log.info("Created seed resource: {}", resource1.getTitle());

            // Resource 2
            GroupResource resource2 = new GroupResource();
            resource2.setTitle("Linear Algebra Lecture Notes");
            resource2.setDescription("Complete notes on vectors, matrices, and transformations");
            resource2.setFileUrl("uploads/resources/linear-algebra-notes.pdf");
            resource2.setFileType("pdf");
            resource2.setGroup(group1);
            resource2.setUploadedBy(teacher1);
            resource2.setIsActive(true);
            groupResourceRepository.save(resource2);
            log.info("Created seed resource: {}", resource2.getTitle());

            // Resource 3 for Group 2
            if (groups.size() > 1) {
                Group group2 = groups.get(1); // Physics Lab
                GroupResource resource3 = new GroupResource();
                resource3.setTitle("Experimental Setup Guide");
                resource3.setDescription("Step-by-step guide for conducting physics experiments");
                resource3.setFileUrl("uploads/resources/physics-experiments.pdf");
                resource3.setFileType("pdf");
                resource3.setGroup(group2);
                resource3.setUploadedBy(teacher1);
                resource3.setIsActive(true);
                groupResourceRepository.save(resource3);
                log.info("Created seed resource: {}", resource3.getTitle());
            }

            // Resource 4 for Group 3
            if (groups.size() > 2) {
                Group group3 = groups.get(2); // Web Development
                GroupResource resource4 = new GroupResource();
                resource4.setTitle("React Tutorial");
                resource4.setDescription("Learn React from basics to advanced concepts");
                resource4.setFileUrl("uploads/resources/react-tutorial.pdf");
                resource4.setFileType("pdf");
                resource4.setGroup(group3);
                resource4.setUploadedBy(teacher1);
                resource4.setIsActive(true);
                groupResourceRepository.save(resource4);
                log.info("Created seed resource: {}", resource4.getTitle());
            }
        }
    }

    private record TeacherSeed(String username, String email, String firstName, String lastName) {}
    private record StudentSeed(String username, String email, String firstName, String lastName, List<ClassCategory> classCategories) {}
}
