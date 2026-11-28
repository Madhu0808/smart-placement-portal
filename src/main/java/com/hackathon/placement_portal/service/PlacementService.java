package com.hackathon.placement_portal.service;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import com.hackathon.placement_portal.entity.*;
import com.hackathon.placement_portal.repository.*;
import com.hackathon.placement_portal.security.JwtUtil;

@Service
public class PlacementService {

    @Autowired private UserRepository userRepo;
    @Autowired private JobRepository jobRepo;
    @Autowired private ApplicationRepository appRepo;
    @Autowired private NotificationRepository notifRepo;
    @Autowired private PlacementDriveRepository driveRepo;
    @Autowired private JwtUtil jwtUtil;

    @Value("${app.upload-dir:uploads}")
    private String uploadDirectory;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    private static final List<String> KNOWN_SKILLS = Arrays.asList(
        "java", "spring boot", "spring", "react", "angular", "vue", "node.js", "nodejs",
        "javascript", "typescript", "python", "c++", "c#", "sql", "mysql", "postgresql",
        "mongodb", "html", "css", "tailwind", "git", "github", "docker", "kubernetes",
        "aws", "azure", "rest api", "microservices", "hibernate", "jpa", "linux", "dsa",
        "data structures", "algorithms", "oop", "jdbc", "servlets", "jsp", "junit"
    );

    // ==================== 1. AUTH & USER MANAGEMENT ====================

    public Map<String, Object> login(String email, String password) {
        User user = email == null ? null : userRepo.findByEmail(email.trim().toLowerCase(Locale.ROOT));
        if (user == null || password == null || !passwordMatchesAndUpgrade(user, password)) {
            throw new RuntimeException("Invalid email or password");
        }
        return buildAuthResponse(user);
    }

    private boolean passwordMatchesAndUpgrade(User user, String password) {
        String stored = user.getPassword();
        if (stored == null) return false;

        // Upgrade accounts created before password hashing the next time they sign in.
        if (stored.startsWith("$2a$") || stored.startsWith("$2b$") || stored.startsWith("$2y$")) {
            return passwordEncoder.matches(password, stored);
        }
        if (!stored.equals(password)) return false;
        user.setPassword(passwordEncoder.encode(password));
        userRepo.save(user);
        return true;
    }

    public Map<String, Object> refreshSession(Long userId) {
        User user = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("Session expired"));
        return buildAuthResponse(user);
    }

    private Map<String, Object> buildAuthResponse(User user) {
        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole());
        Map<String, Object> response = new HashMap<>();
        response.put("accessToken", token);
        response.put("token", token);
        response.put("user", user);
        response.put("role", user.getRole());
        response.put("name", user.getName());
        return response;
    }

    public User register(User user) {
        if (user.getRole() == null || user.getRole().isEmpty()) {
            user.setRole("STUDENT");
        }
        user.setRole(user.getRole().trim().toUpperCase(Locale.ROOT));
        if (!"STUDENT".equals(user.getRole()) && !"RECRUITER".equals(user.getRole())) {
            throw new RuntimeException("Only student and recruiter accounts can self-register.");
        }
        if (user.getEmail() == null || user.getEmail().isBlank()) {
            throw new RuntimeException("Email is required.");
        }
        if (user.getPassword() == null || user.getPassword().isBlank()) {
            throw new RuntimeException("Password is required.");
        }
        String normalizedEmail = user.getEmail().trim().toLowerCase(Locale.ROOT);
        if (userRepo.existsByEmail(normalizedEmail)) {
            throw new RuntimeException("An account with this email already exists.");
        }
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        if ("STUDENT".equals(user.getRole())) {
            user.setVerified(true);
            if (user.getCgpa() == 0.0) {
                user.setCgpa(8.0);
            }
        } else if ("RECRUITER".equals(user.getRole())) {
            user.setVerified(false);
        }
        return userRepo.save(user);
    }

    public User getUserById(Long id) {
        return userRepo.findById(id).orElseThrow();
    }

    public User updateStudentPreferences(Long studentId, User updates) {
        User student = userRepo.findById(studentId).orElseThrow();
        if (updates.getSkills() != null) student.setSkills(updates.getSkills());
        if (updates.getPreferredRole() != null) student.setPreferredRole(updates.getPreferredRole());
        if (updates.getPreferredLocation() != null) student.setPreferredLocation(updates.getPreferredLocation());
        if (updates.getPreferredJobType() != null) student.setPreferredJobType(updates.getPreferredJobType());
        if (updates.getResumeUrl() != null) student.setResumeUrl(updates.getResumeUrl());
        return userRepo.save(student);
    }

    public User processUploadedResume(Long studentId, String fileName, byte[] fileBytes) {
        User student = userRepo.findById(studentId).orElseThrow();
        String extractedText = "";

        try {
            if (fileName != null && fileName.toLowerCase().endsWith(".pdf")) {
                try (PDDocument document = Loader.loadPDF(fileBytes)) {
                    PDFTextStripper stripper = new PDFTextStripper();
                    extractedText = stripper.getText(document);
                }
            } else {
                extractedText = new String(fileBytes, StandardCharsets.UTF_8);
            }

            Path uploadDir = Paths.get(uploadDirectory);
            Files.createDirectories(uploadDir);
            String safeName = studentId + "_" + (fileName != null ? fileName.replaceAll("[^a-zA-Z0-9._-]", "_") : "resume.pdf");
            Files.write(uploadDir.resolve(safeName), fileBytes);
            student.setResumeUrl("/api/resumes/" + safeName);
        } catch (Exception e) {
            throw new RuntimeException("Could not read resume file: " + e.getMessage());
        }

        String lower = extractedText.toLowerCase();
        Set<String> mergedSkills = new LinkedHashSet<>(parseSkillSet(student.getSkills()));
        for (String skill : KNOWN_SKILLS) {
            if (lower.contains(skill)) {
                mergedSkills.add(skill);
            }
        }

        student.setSkills(String.join(", ", mergedSkills));
        return userRepo.save(student);
    }

    public List<User> getUsersByRole(String role) {
        return userRepo.findByRole(role);
    }

    public User verifyRecruiter(Long recruiterId) {
        User recruiter = userRepo.findById(recruiterId).orElseThrow();
        recruiter.setVerified(true);
        return userRepo.save(recruiter);
    }

    // ==================== 2. JOBS & WEIGHTED SKILL-GAP ====================

    public Job postJob(Long recruiterId, Job job) {
        User recruiter = userRepo.findById(recruiterId).orElseThrow();
        if (!recruiter.isVerified()) {
            throw new RuntimeException("Your recruiter account is pending Admin verification. Ask the Placement Admin to approve your account first.");
        }
        job.setRecruiterId(recruiterId);
        if (job.getCompany() == null || job.getCompany().isEmpty()) {
            job.setCompany(recruiter.getCompanyName());
        }
        job.setApprovalStatus("PENDING");
        return jobRepo.save(job);
    }

    public void deleteJobByRecruiter(Long recruiterId, Long jobId) {
        Job job = jobRepo.findById(jobId).orElseThrow(() -> new RuntimeException("Job not found"));
        if (!job.getRecruiterId().equals(recruiterId)) {
            throw new RuntimeException("Unauthorized: You can only delete your own posted jobs.");
        }
        jobRepo.delete(job);
    }

    public List<Job> getApprovedJobs() {
        return jobRepo.findByApprovalStatus("APPROVED");
    }

    public List<Job> getAllJobsForAdmin() {
        return jobRepo.findAll();
    }

    public List<Job> getJobsByRecruiter(Long recruiterId) {
        return jobRepo.findByRecruiterId(recruiterId);
    }

    public Job updateJobStatus(Long jobId, String status) {
        Job job = jobRepo.findById(jobId).orElseThrow();
        job.setApprovalStatus(status);
        return jobRepo.save(job);
    }

    // Weighted Skill-Gap Tracker (Core skills = 2x weight, Other skills = 1x weight)
    public Map<String, Object> analyzeSkillGap(Long studentId, Long jobId) {
        User student = userRepo.findById(studentId).orElseThrow();
        Job job = jobRepo.findById(jobId).orElseThrow();

        Set<String> studentSkills = parseSkillSet(student.getSkills());
        Set<String> coreSkills = parseSkillSet(job.getHighlightedSkills());
        Set<String> allRequired = parseSkillSet(job.getAllSkills());

        List<String> matchedCore = new ArrayList<>();
        List<String> missingCore = new ArrayList<>();
        List<String> matchedOther = new ArrayList<>();
        List<String> missingOther = new ArrayList<>();

        int totalWeight = 0;
        int earnedWeight = 0;

        for (String skill : allRequired) {
            boolean isCore = coreSkills.contains(skill);
            int weight = isCore ? 2 : 1;
            totalWeight += weight;

            if (studentSkills.contains(skill)) {
                earnedWeight += weight;
                if (isCore) matchedCore.add(skill);
                else matchedOther.add(skill);
            } else {
                if (isCore) missingCore.add(skill);
                else missingOther.add(skill);
            }
        }

        int matchPercentage = (totalWeight > 0) ? (earnedWeight * 100) / totalWeight : 100;

        List<String> roadmap = new ArrayList<>();
        for (String core : missingCore) {
            roadmap.add("[HIGH PRIORITY - CORE SKILL] Master " + core.toUpperCase() + " and build a mini-project first.");
        }
        for (String other : missingOther) {
            roadmap.add("[SECONDARY SKILL] Practice fundamentals of " + other.toUpperCase() + ".");
        }

        Map<String, Object> report = new HashMap<>();
        report.put("studentName", student.getName());
        report.put("jobTitle", job.getTitle());
        report.put("company", job.getCompany());
        report.put("matchPercentage", matchPercentage);
        report.put("matchedCoreSkills", matchedCore);
        report.put("missingCoreSkills", missingCore);
        report.put("matchedOtherSkills", matchedOther);
        report.put("missingOtherSkills", missingOther);
        report.put("learningRoadmap", roadmap);
        return report;
    }

    private Set<String> parseSkillSet(String csv) {
        Set<String> set = new LinkedHashSet<>();
        if (csv == null || csv.trim().isEmpty()) return set;
        for (String s : csv.toLowerCase().split(",")) {
            if (!s.trim().isEmpty()) set.add(s.trim());
        }
        return set;
    }

    // ==================== 3. APPLICATIONS & NOTIFICATIONS ====================

    public Application applyToJob(Long studentId, Long jobId) {
        User student = userRepo.findById(studentId).orElseThrow();
        Job job = jobRepo.findById(jobId).orElseThrow();

        for (Application existing : appRepo.findByStudentId(studentId)) {
            if (existing.getJobId().equals(jobId) && !"WITHDRAWN".equals(existing.getStatus())) {
                throw new RuntimeException("You have already applied to this job.");
            }
        }

        if (student.getCgpa() < job.getMinCgpa()) {
            throw new RuntimeException("Ineligible: Minimum CGPA required is " + job.getMinCgpa());
        }
        if (student.getBacklogs() > job.getMaxBacklogs()) {
            throw new RuntimeException("Ineligible: Maximum allowed backlogs is " + job.getMaxBacklogs());
        }

        Map<String, Object> gap = analyzeSkillGap(studentId, jobId);
        int score = (int) gap.get("matchPercentage");

        Application app = new Application();
        app.setStudentId(studentId);
        app.setJobId(jobId);
        app.setRecruiterId(job.getRecruiterId());
        app.setStudentName(student.getName());
        app.setStudentEmail(student.getEmail());
        app.setResumeUrl(student.getResumeUrl());
        app.setJobTitle(job.getTitle());
        app.setCompany(job.getCompany());
        app.setMatchScore(score);
        app.setStatus("APPLIED");
        app.setRecruiterMessage("Application received. Under review by " + job.getCompany() + ".");

        Application saved = appRepo.save(app);
        createNotification(studentId, "Applied to " + job.getTitle() + " at " + job.getCompany() + " (Match Score: " + score + "%)");
        return saved;
    }

    public List<Application> getStudentApplications(Long studentId) {
        return appRepo.findByStudentId(studentId);
    }

    public Application withdrawApplication(Long studentId, Long applicationId) {
        Application app = appRepo.findById(applicationId).orElseThrow();
        if (!app.getStudentId().equals(studentId)) {
            throw new RuntimeException("Unauthorized to withdraw this application.");
        }
        app.setStatus("WITHDRAWN");
        return appRepo.save(app);
    }

    public List<Application> getRecruiterApplications(Long recruiterId) {
        return appRepo.findByRecruiterId(recruiterId);
    }

    public List<Application> getAllApplications() {
        return appRepo.findAll();
    }

    public Application updateApplicationStatus(Long recruiterId, Long applicationId, String status, String rejectionReason, String recruiterMessage) {
        Application app = appRepo.findById(applicationId).orElseThrow();
        if (!app.getRecruiterId().equals(recruiterId)) {
            throw new RuntimeException("Unauthorized: This application belongs to another recruiter.");
        }

        app.setStatus(status);
        if ("REJECTED".equalsIgnoreCase(status)) {
            app.setRejectionReason(rejectionReason);
        }
        if (recruiterMessage != null && !recruiterMessage.trim().isEmpty()) {
            app.setRecruiterMessage(recruiterMessage);
        }

        Application updated = appRepo.save(app);

        String alert = "Update from " + app.getCompany() + " (" + app.getJobTitle() + "): Status changed to " + status;
        if ("REJECTED".equalsIgnoreCase(status) && rejectionReason != null) {
            alert += " | Reason: " + rejectionReason;
        } else if (recruiterMessage != null && !recruiterMessage.isEmpty()) {
            alert += " | Note: " + recruiterMessage;
        }
        createNotification(app.getStudentId(), alert);

        return updated;
    }

    // ==================== 4. NOTIFICATIONS & DRIVES ====================

    public Notification createNotification(Long userId, String message) {
        Notification n = new Notification();
        n.setUserId(userId);
        n.setMessage(message);
        n.setTimestamp(LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd MMM, hh:mm a")));
        return notifRepo.save(n);
    }

    public List<Notification> getNotificationsForStudent(Long studentId) {
        return notifRepo.findByUserIdInOrderByIdDesc(Arrays.asList(studentId, 0L));
    }

    public List<PlacementDrive> getAllDrives() {
        return driveRepo.findAll();
    }

    public PlacementDrive createDrive(PlacementDrive drive) {
        PlacementDrive saved = driveRepo.save(drive);
        createNotification(0L, "New Campus Drive Announced: " + drive.getDriveName() + " (" + drive.getCompanyName() + ") on " + drive.getDriveDate());
        return saved;
    }
}
