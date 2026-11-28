package com.hackathon.placement_portal;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Profile;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.Locale;

import com.hackathon.placement_portal.entity.*;
import com.hackathon.placement_portal.repository.*;

@SpringBootApplication
public class PlacementPortalApplication {

    public static void main(String[] args) {
        SpringApplication.run(PlacementPortalApplication.class, args);
    }

    @Bean
    @Profile("!prod")
    CommandLineRunner seedPortalData(
            UserRepository userRepo,
            JobRepository jobRepo,
            PlacementDriveRepository driveRepo,
            NotificationRepository notifRepo) {
        return args -> {
            // 1. Sample Student
            User student = new User();
            student.setName("Vara Prasad");
            student.setEmail("student@college.edu");
            student.setPassword("1234");
            student.setRole("STUDENT");
            student.setSkills("Java, SQL, HTML, Git");
            student.setPreferredRole("Backend Developer");
            student.setPreferredLocation("Hyderabad");
            student.setPreferredJobType("INTERNSHIP");
            student.setResumeUrl("https://drive.google.com/sample-resume-vara");
            student.setCgpa(8.4);
            student.setBranch("CSE");
            student.setBacklogs(0);
            student.setVerified(true);
            student = userRepo.save(student);

            // 2. Sample Recruiter
            User recruiter = new User();
            recruiter.setName("Ananya Sharma");
            recruiter.setEmail("recruiter@technova.com");
            recruiter.setPassword("1234");
            recruiter.setRole("RECRUITER");
            recruiter.setCompanyName("TechNova Solutions");
            recruiter.setVerified(true);
            recruiter = userRepo.save(recruiter);

            // 3. Sample Admin
            User admin = new User();
            admin.setName("Placement Officer");
            admin.setEmail("admin@college.edu");
            admin.setPassword("1234");
            admin.setRole("ADMIN");
            admin.setVerified(true);
            userRepo.save(admin);

            // 4. Sample Job 1 (Closing Soon - Nov 30, 2026)
            Job j1 = new Job();
            j1.setRecruiterId(recruiter.getId());
            j1.setTitle("Java Backend Intern");
            j1.setCompany("TechNova Solutions");
            j1.setExperience("Fresher");
            j1.setDescription("Build RESTful APIs using Spring Boot and SQL databases.");
            j1.setAllSkills("Java, Spring Boot, SQL, REST API, Git");
            j1.setHighlightedSkills("Java, Spring Boot");
            j1.setStipendOrSalary("25,000 / month");
            j1.setLocation("Hyderabad");
            j1.setJobType("INTERNSHIP");
            j1.setPostedDate("2026-11-26");
            j1.setClosingDate("2026-11-30");
            j1.setOpenings(5);
            j1.setMinCgpa(7.0);
            j1.setAllowedBranches("CSE, IT, ECE");
            j1.setMaxBacklogs(0);
            j1.setApprovalStatus("APPROVED");
            jobRepo.save(j1);

            // 5. Sample Job 2
            Job j2 = new Job();
            j2.setRecruiterId(recruiter.getId());
            j2.setTitle("Full Stack Software Engineer");
            j2.setCompany("TechNova Solutions");
            j2.setExperience("0-1 Years");
            j2.setDescription("Develop end-to-end web features with Java and React.");
            j2.setAllSkills("Java, Spring Boot, React, SQL, Docker");
            j2.setHighlightedSkills("Java, React, SQL");
            j2.setStipendOrSalary("7.5 LPA");
            j2.setLocation("Bengaluru");
            j2.setJobType("FULL_TIME");
            j2.setPostedDate("2026-11-28");
            j2.setClosingDate("2026-12-10");
            j2.setOpenings(3);
            j2.setMinCgpa(7.5);
            j2.setAllowedBranches("CSE, IT");
            j2.setMaxBacklogs(0);
            j2.setApprovalStatus("APPROVED");
            jobRepo.save(j2);

            // 6. Sample Campus Drive
            PlacementDrive drive = new PlacementDrive();
            drive.setDriveName("Winter Campus Hiring Drive 2026");
            drive.setCompanyName("TechNova Solutions");
            drive.setDriveDate("2026-12-05");
            drive.setMinCgpa(7.0);
            drive.setEligibleBranches("CSE, IT, ECE");
            drive.setStatus("UPCOMING");
            driveRepo.save(drive);

            // 7. Initial Global Notification
            Notification n = new Notification();
            n.setUserId(0L);
            n.setMessage("Welcome to Smart Placement Portal! Winter Campus Hiring Drive registrations are now open.");
            n.setTimestamp("28 Nov, 11:00 AM");
            notifRepo.save(n);
        };
    }

    @Bean
    @Profile("prod")
    CommandLineRunner bootstrapProductionAdmin(
            UserRepository userRepo,
            @Value("${ADMIN_BOOTSTRAP_EMAIL:}") String adminEmail,
            @Value("${ADMIN_BOOTSTRAP_PASSWORD:}") String adminPassword) {
        return args -> {
            if (adminEmail.isBlank() && adminPassword.isBlank()) return;
            if (adminEmail.isBlank() || adminPassword.isBlank()) {
                throw new IllegalStateException("Set both ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD to create the initial admin.");
            }

            String normalizedEmail = adminEmail.trim().toLowerCase(Locale.ROOT);
            User existing = userRepo.findByEmail(normalizedEmail);
            if (existing != null) {
                if (!"ADMIN".equals(existing.getRole())) {
                    throw new IllegalStateException("ADMIN_BOOTSTRAP_EMAIL is already used by a non-admin account.");
                }
                return;
            }

            User admin = new User();
            admin.setName("Placement Administrator");
            admin.setEmail(normalizedEmail);
            admin.setPassword(new BCryptPasswordEncoder().encode(adminPassword));
            admin.setRole("ADMIN");
            admin.setVerified(true);
            userRepo.save(admin);
        };
    }
}
