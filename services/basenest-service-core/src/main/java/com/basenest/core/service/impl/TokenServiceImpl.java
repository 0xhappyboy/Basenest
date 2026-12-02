package com.basenest.core.service.impl;

import com.basenest.core.pojo.bo.JwtClaims;
import com.basenest.core.service.ITokenService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

/**
 * @ClassName TokenServiceImpl
 * @Description Token service implementation using JWT
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
@Service
public class TokenServiceImpl implements ITokenService {

    @Value("${app.auth.jwt-secret}")
    private String secret;

    @Value("${app.auth.jwt-expire-days}")
    private Long expireDays;

    private SecretKey getSigningKey() {
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    @Override
    public String generateToken(Long userId, String username) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("username", username);
        claims.put("userId", userId);

        long expirationMillis = expireDays * 24 * 60 * 60 * 1000;

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(String.valueOf(userId))
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis() + expirationMillis))
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    @Override
    public JwtClaims parseToken(String token) {
        try {
            Claims claims = Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token)
                    .getBody();

            JwtClaims jwtClaims = new JwtClaims();
            jwtClaims.setSub(claims.getSubject());
            jwtClaims.setUsername(claims.get("username", String.class));
            jwtClaims.setIat(claims.getIssuedAt().getTime() / 1000);
            jwtClaims.setExp(claims.getExpiration().getTime() / 1000);

            return jwtClaims;
        } catch (Exception e) {
            return null;
        }
    }

    @Override
    public boolean isTokenExpired(JwtClaims claims) {
        if (claims == null || claims.getExp() == null) {
            return true;
        }
        return claims.getExp() * 1000 < System.currentTimeMillis();
    }
}