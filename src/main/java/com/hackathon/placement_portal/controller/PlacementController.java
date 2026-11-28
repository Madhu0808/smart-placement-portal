package com.hackathon.placement_portal.controller;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.hackathon.placement_portal.entity.*;
import com.hackathon.placement_portal.service.PlacementService;
import com.hackathon.placement_portal.security.JwtUtil;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@RestController
@RequestMapping("/api")
public class PlacementController {

    @Value("${app.upload-dir:uploads}")
    private String uploadDirectory;

    @Value("${app.cookie.secure:false}")
    private boolean secureCookie;

    @Value("${app.cookie.same-site:Lax}")
    private String cookieSameSite;

    @Autowired
    private PlacementService placementService;

    @Autowired
    private JwtUtil jwtUtil;

    private Long getUserId(HttpServletRequest request) {
        return (Long) request.getAttribute("currentUserId");
    }

    // ==================== 1. PUBLIC AUTH & FILE ENDPOINTS ====================

    @PostMapping("/auth/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body, HttpServletResponse response) {
        try {
            Map<String, Object> auth = placementService.login(body.get("email"), body.get("password"));
            setRefreshCookie(response, (String) auth.get("accessToken"));
            return ResponseEntity.ok(auth);
        } catch (RuntimeException e) {
            return ResponseEntity.status(401).body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/auth/refresh")
    public ResponseEntity<?> refresh(
            @CookieValue(name = "refresh_token", required = false) String refreshToken,
            HttpServletResponse response) {
        if (refreshToken == null || refreshToken.isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("message", "No active session"));
        }
        try {
            Map<String, String> claims = jwtUtil.validateAndExtract(refreshToken);
            if (claims == null || claims.get("userId") == null) {
                return ResponseEntity.status(401).body(Map.of("message", "Invalid or expired refresh token"));
            }
            Map<String, Object> session = placementService.refreshSession(Long.parseLong(claims.get("userId")));
            setRefreshCookie(response, (String) session.get("accessToken"));
            return ResponseEntity.ok(session);
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("message", "Invalid refresh token"));
        }
    }

    @PostMapping("/auth/logout")
    public ResponseEntity<?> logout(HttpServletResponse response) {
        ResponseCookie cookie = ResponseCookie.from("refresh_token", "")
                .httpOnly(true)
                .secure(secureCookie)
                .path("/")
                .maxAge(0)
                .sameSite(cookieSameSite)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
        return ResponseEntity.ok(Map.of("message", "Logged out"));
    }

    @PostMapping("/auth/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        user.setRole("STUDENT");
        return ResponseEntity.ok(placementService.register(user));
    }

    @PostMapping("/auth/register/student")
    public ResponseEntity<?> registerStudent(@RequestBody User user) {
        user.setRole("STUDENT");
        return ResponseEntity.ok(placementService.register(user));
    }

    @PostMapping("/auth/register/recruiter")
    public ResponseEntity<?> registerRecruiter(@RequestBody User user) {
        user.setRole("RECRUITER");
        return ResponseEntity.ok(placementService.register(user));
    }

    @GetMapping("/resumes/{fileName:.+}")
    public ResponseEntity<byte[]> viewResume(@PathVariable String fileName) {
        try {
            Path uploadDir = Paths.get(uploadDirectory).toAbsolutePath().normalize();
            Path filePath = uploadDir.resolve(fileName).normalize();
            if (!filePath.startsWith(uploadDir)) {
                return ResponseEntity.badRequest().build();
            }
            byte[] bytes = Files.readAllBytes(filePath);
            MediaType mediaType = fileName.toLowerCase().endsWith(".pdf")
                    ? MediaType.APPLICATION_PDF
                    : MediaType.TEXT_PLAIN;

            return ResponseEntity.ok()
                    .contentType(mediaType)
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + fileName + "\"")
                    .body(bytes);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    private void setRefreshCookie(HttpServletResponse response, String token) {
        ResponseCookie cookie = ResponseCookie.from("refresh_token", token)
                .httpOnly(true)
                .secure(secureCookie)
                .path("/")
                .maxAge(24 * 60 * 60)
                .sameSite(cookieSameSite)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    // ==================== 2. STUDENT / APPLICANT ENDPOINTS ====================

    @GetMapping("/users/me")
    public User getMyProfile(HttpServletRequest request) {
        return placementService.getUserById(getUserId(request));
    }

    @PutMapping("/users/me/preferences")
    public User updateMyPreferences(@RequestBody User updates, HttpServletRequest request) {
        return placementService.updateStudentPreferences(getUserId(request), updates);
    }

    @PostMapping("/users/me/resume")
    public ResponseEntity<?> uploadResume(@RequestParam("file") MultipartFile file, HttpServletRequest request) {
        try {
            User updated = placementService.processUploadedResume(
                    getUserId(request),
                    file.getOriginalFilename(),
                    file.getBytes()
            );
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/jobs")
    public List<Job> getApprovedJobs() {
        return placementService.getApprovedJobs();
    }

    @GetMapping("/jobs/{jobId}/skill-gap")
    public Map<String, Object> getSkillGap(@PathVariable Long jobId, HttpServletRequest request) {
        return placementService.analyzeSkillGap(getUserId(request), jobId);
    }

    @PostMapping("/jobs/{jobId}/apply")
    public ResponseEntity<?> applyToJob(@PathVariable Long jobId, HttpServletRequest request) {
        try {
            return ResponseEntity.ok(placementService.applyToJob(getUserId(request), jobId));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/applications/me")
    public List<Application> getMyApplications(HttpServletRequest request) {
        return placementService.getStudentApplications(getUserId(request));
    }

    @PutMapping("/applications/{applicationId}/withdraw")
    public ResponseEntity<?> withdrawApplication(@PathVariable Long applicationId, HttpServletRequest request) {
        try {
            return ResponseEntity.ok(placementService.withdrawApplication(getUserId(request), applicationId));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/notifications/me")
    public List<Notification> getMyNotifications(HttpServletRequest request) {
        return placementService.getNotificationsForStudent(getUserId(request));
    }

    // ==================== 3. RECRUITER ENDPOINTS ====================

    @PostMapping("/recruiter/jobs")
    public ResponseEntity<?> postJob(@RequestBody Job job, HttpServletRequest request) {
        try {
            return ResponseEntity.ok(placementService.postJob(getUserId(request), job));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/recruiter/jobs")
    public List<Job> getMyPostedJobs(HttpServletRequest request) {
        return placementService.getJobsByRecruiter(getUserId(request));
    }

    @DeleteMapping("/recruiter/jobs/{jobId}")
    public ResponseEntity<?> deleteMyJob(@PathVariable Long jobId, HttpServletRequest request) {
        try {
            placementService.deleteJobByRecruiter(getUserId(request), jobId);
            return ResponseEntity.ok(Map.of("message", "Job deleted"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/recruiter/applications")
    public List<Application> getRecruiterApplications(HttpServletRequest request) {
        return placementService.getRecruiterApplications(getUserId(request));
    }

    @PutMapping("/recruiter/applications/{applicationId}/status")
    public ResponseEntity<?> updateApplicationStatus(
            @PathVariable Long applicationId,
            @RequestBody Map<String, String> body,
            HttpServletRequest request) {
        try {
            Application updated = placementService.updateApplicationStatus(
                    getUserId(request),
                    applicationId,
                    body.get("status"),
                    body.get("rejectionReason"),
                    body.get("recruiterMessage")
            );
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // ==================== 4. ADMIN ENDPOINTS ====================

    @GetMapping("/admin/users")
    public List<User> getUsersByRole(@RequestParam String role) {
        return placementService.getUsersByRole(role);
    }

    @PutMapping("/admin/recruiters/{id}/verify")
    public User verifyRecruiter(@PathVariable Long id) {
        return placementService.verifyRecruiter(id);
    }

    @GetMapping("/admin/jobs")
    public List<Job> getAllJobsForAdmin() {
        return placementService.getAllJobsForAdmin();
    }

    @PutMapping("/admin/jobs/{id}/status")
    public Job updateJobStatus(@PathVariable Long id, @RequestParam String status) {
        return placementService.updateJobStatus(id, status);
    }

    @GetMapping("/admin/applications")
    public List<Application> getAllApplications() {
        return placementService.getAllApplications();
    }

    @GetMapping("/admin/drives")
    public List<PlacementDrive> getAllDrives() {
        return placementService.getAllDrives();
    }

    @PostMapping("/admin/drives")
    public PlacementDrive createDrive(@RequestBody PlacementDrive drive) {
        return placementService.createDrive(drive);
    }

    @PostMapping("/admin/notifications")
    public Notification broadcastNotification(@RequestBody Map<String, String> body) {
        return placementService.createNotification(0L, body.get("message"));
    }
}
