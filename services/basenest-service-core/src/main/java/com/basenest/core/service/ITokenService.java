package com.basenest.core.service;

import com.basenest.core.pojo.bo.JwtClaims;

/**
 * @ClassName ITokenService
 * @Description Token service interface for JWT operations
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
public interface ITokenService {

    /**
     * Generate a JWT token for the given user
     *
     * @param userId   user ID
     * @param username username
     * @return JWT token string
     */
    String generateToken(Long userId, String username);

    /**
     * Parse and validate a JWT token
     *
     * @param token JWT token string
     * @return JwtClaims if valid, null otherwise
     */
    JwtClaims parseToken(String token);

    /**
     * Check if the token is expired
     *
     * @param claims JWT claims
     * @return true if expired, false otherwise
     */
    boolean isTokenExpired(JwtClaims claims);
}