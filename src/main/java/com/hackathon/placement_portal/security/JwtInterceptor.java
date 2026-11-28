package com.hackathon.placement_portal.security;

import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtInterceptor implements HandlerInterceptor {

    @Autowired
    private JwtUtil jwtUtil;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // Allow CORS preflight OPTIONS requests through
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }

        String path = request.getRequestURI();

        // Public endpoints: Login, Register, Uploaded Resumes, H2 Console, and Static Frontend files
        if (path.startsWith("/api/auth/") || path.startsWith("/api/resumes/") || path.startsWith("/h2-console") || !path.startsWith("/api/")) {
            return true;
        }

        // Read Authorization: Bearer <token> header
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("{\"message\":\"Missing or invalid Authorization token\"}");
            return false;
        }

        String token = authHeader.substring(7);
        Map<String, String> claims = jwtUtil.validateAndExtract(token);
        if (claims == null) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("{\"message\":\"Invalid or expired JWT token\"}");
            return false;
        }

        String role = claims.get("role");
        Long userId = Long.parseLong(claims.get("userId"));

        // Server-enforced Role Isolation
        if (path.startsWith("/api/admin") && !"ADMIN".equals(role)) {
            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
            response.getWriter().write("{\"message\":\"Access denied: ADMIN role required\"}");
            return false;
        }
        if (path.startsWith("/api/recruiter") && !"RECRUITER".equals(role)) {
            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
            response.getWriter().write("{\"message\":\"Access denied: RECRUITER role required\"}");
            return false;
        }

        // Attach verified userId & role to the request for Controller use
        request.setAttribute("currentUserId", userId);
        request.setAttribute("currentUserRole", role);
        return true;
    }
}