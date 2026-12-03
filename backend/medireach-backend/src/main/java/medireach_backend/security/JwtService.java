package medireach_backend.security;

import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Date;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    private final byte[] secretKey;

    // Set app.jwt.secret (env var APP_JWT_SECRET), at least 32 characters.
    // Without it a random key is used, so a restart logs everyone out.
    public JwtService(@Value("${app.jwt.secret:}") String secret) {

        if (secret.isBlank()) {
            secretKey = new byte[32];
            new SecureRandom().nextBytes(secretKey);
        } else {
            secretKey = secret.getBytes(StandardCharsets.UTF_8);
        }
    }

    // Generate JWT token
    public String generateToken(String email, String role) {

        return Jwts.builder()
                .subject(email)
                .claim("role", role)
                .issuedAt(new Date())
                .expiration(new Date(
                        System.currentTimeMillis() + 1000 * 60 * 60))
                .signWith(
                        Keys.hmacShaKeyFor(secretKey),
                        SignatureAlgorithm.HS256)
                .compact();
    }

    // Extract email from JWT
    public String extractEmail(String token) {

        return getClaims(token).getSubject();
    }

    // Extract role from JWT
    public String extractRole(String token) {

        return getClaims(token).get("role", String.class);
    }

    // Validate JWT
    public boolean isTokenValid(String token) {

        try {
            getClaims(token);
            return true;

        } catch (Exception e) {
            return false;
        }
    }

    // Read claims from JWT
    private Claims getClaims(String token) {

        return Jwts.parser()
                .verifyWith(
                        Keys.hmacShaKeyFor(secretKey))
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}