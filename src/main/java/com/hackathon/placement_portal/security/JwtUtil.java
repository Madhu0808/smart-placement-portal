package com.hackathon.placement_portal.security;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import java.security.MessageDigest;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class JwtUtil {

    @Value("${app.jwt.secret}")
    private String secret;

    // Generate a signed JWT token containing userId, email, and role
    public String generateToken(Long userId, String email, String role) {
        String headerJson = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";
        String payloadJson = String.format(
            "{\"userId\":%d,\"email\":\"%s\",\"role\":\"%s\",\"exp\":%d}",
            userId, email, role, System.currentTimeMillis() + (24 * 60 * 60 * 1000L)
        );

        String header = base64UrlEncode(headerJson.getBytes(StandardCharsets.UTF_8));
        String payload = base64UrlEncode(payloadJson.getBytes(StandardCharsets.UTF_8));
        String signature = hmacSha256(header + "." + payload);

        return header + "." + payload + "." + signature;
    }

    // Validate signature and extract userId, email, and role
    public Map<String, String> validateAndExtract(String token) {
        try {
            String[] parts = token.split("\\.");
            if (parts.length != 3) return null;

            String expectedSig = hmacSha256(parts[0] + "." + parts[1]);
            if (!MessageDigest.isEqual(
                    expectedSig.getBytes(StandardCharsets.US_ASCII),
                    parts[2].getBytes(StandardCharsets.US_ASCII))) return null;

            String payloadJson = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
            Map<String, String> claims = new HashMap<>();

            // Simple Core Java JSON parsing for userId, email, role
            String clean = payloadJson.replace("{", "").replace("}", "").replace("\"", "");
            for (String pair : clean.split(",")) {
                String[] kv = pair.split(":", 2);
                if (kv.length == 2) {
                    claims.put(kv[0].trim(), kv[1].trim());
                }
            }
            long expiresAt = Long.parseLong(claims.getOrDefault("exp", "0"));
            if (expiresAt <= System.currentTimeMillis()
                    || claims.get("userId") == null
                    || claims.get("role") == null) return null;
            return claims;
        } catch (Exception e) {
            return null;
        }
    }

    private String hmacSha256(String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return base64UrlEncode(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new RuntimeException("JWT signing failed", e);
        }
    }

    private String base64UrlEncode(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
