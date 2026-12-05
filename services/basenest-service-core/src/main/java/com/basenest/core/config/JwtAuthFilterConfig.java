package com.basenest.core.config;

import com.basenest.core.pojo.bo.JwtClaims;
import com.basenest.core.service.ITokenService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;

/**
 * @ClassName JwtAuthFilterConfig
 * @Description JWT authentication filter for all requests
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@Component
public class JwtAuthFilterConfig extends OncePerRequestFilter {
    @Autowired
    private ITokenService tokenService;
    // Paths that do not require authentication
    private static final List<String> WHITE_LIST = Arrays.asList(
            "/auth/login",
            "/auth/register",
            "/auth/verify"
    );

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }
        String path = request.getRequestURI();
        if (WHITE_LIST.stream().anyMatch(path::startsWith)) {
            filterChain.doFilter(request, response);
            return;
        }
        if (!path.startsWith("/system/") && !path.startsWith("/user/")
                && !path.startsWith("/app/") && !path.startsWith("/ai/")) {
            filterChain.doFilter(request, response);
            return;
        }
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write("{\"code\":401,\"message\":\"Missing or invalid Authorization header\"}");
            return;
        }
        String token = authHeader.substring(7);
        try {
            JwtClaims claims = tokenService.parseToken(token);
            if (claims == null || tokenService.isTokenExpired(claims)) {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                response.setContentType("application/json;charset=UTF-8");
                response.getWriter().write("{\"code\":401,\"message\":\"Token expired or invalid\"}");
                return;
            }
            request.setAttribute("userId", Long.parseLong(claims.getSub()));
            request.setAttribute("username", claims.getUsername());
            filterChain.doFilter(request, response);
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write("{\"code\":401,\"message\":\"Token validation failed: " + e.getMessage() + "\"}");
        }
    }
}