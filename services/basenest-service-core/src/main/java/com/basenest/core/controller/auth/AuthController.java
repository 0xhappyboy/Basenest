package com.basenest.core.controller.system;

import com.basenest.core.pojo.bo.JwtClaims;
import com.basenest.core.pojo.dto.LoginRequest;
import com.basenest.core.pojo.dto.RegisterRequest;
import com.basenest.core.service.ISystemUserService;
import com.basenest.core.service.ITokenService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * @ClassName AuthController
 * @Description Authentication controller for login and register
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private ISystemUserService systemUserService;

    @Autowired
    private ITokenService tokenService;

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody LoginRequest request) {
        Map<String, Object> result = new HashMap<>();
        try {
            // Validate input
            if (request.getUsername() == null || request.getUsername().trim().isEmpty()
                    || request.getPassword() == null || request.getPassword().trim().isEmpty()) {
                result.put("code", 400);
                result.put("message", "Username and password are required");
                return ResponseEntity.badRequest().body(result);
            }

            // Authenticate user
            Long userId = systemUserService.authenticate(request.getUsername(), request.getPassword());
            if (userId == null) {
                result.put("code", 401);
                result.put("message", "Invalid username or password");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(result);
            }

            // Generate token
            String token = tokenService.generateToken(userId, request.getUsername());

            // Record login token
            systemUserService.recordLoginToken(userId, token);

            result.put("code", 200);
            result.put("message", "Login successful");
            result.put("token", token);
            result.put("userId", userId);
            result.put("username", request.getUsername());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            result.put("code", 500);
            result.put("message", "Login failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(result);
        }
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody RegisterRequest request) {
        Map<String, Object> result = new HashMap<>();
        try {
            // Validate input
            if (request.getUsername() == null || request.getUsername().trim().isEmpty()
                    || request.getPassword() == null || request.getPassword().trim().isEmpty()) {
                result.put("code", 400);
                result.put("message", "Username and password are required");
                return ResponseEntity.badRequest().body(result);
            }

            // Register user
            Long userId = systemUserService.registerUser(request);
            if (userId == null) {
                result.put("code", 400);
                result.put("message", "Username already exists");
                return ResponseEntity.badRequest().body(result);
            }

            // Generate token for auto-login after register
            String token = tokenService.generateToken(userId, request.getUsername());

            // Record login token
            systemUserService.recordLoginToken(userId, token);

            result.put("code", 200);
            result.put("message", "Register successful");
            result.put("token", token);
            result.put("userId", userId);
            result.put("username", request.getUsername());
            return ResponseEntity.ok(result);
        } catch (IllegalArgumentException e) {
            result.put("code", 400);
            result.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(result);
        } catch (Exception e) {
            result.put("code", 500);
            result.put("message", "Register failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(result);
        }
    }

    @GetMapping("/verify")
    public ResponseEntity<Map<String, Object>> verify(@RequestHeader("Authorization") String authHeader) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                result.put("code", 401);
                result.put("message", "Invalid authorization header");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(result);
            }

            String token = authHeader.substring(7);
            JwtClaims claims = tokenService.parseToken(token);

            if (claims == null || tokenService.isTokenExpired(claims)) {
                result.put("code", 401);
                result.put("message", "Token invalid or expired");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(result);
            }

            result.put("code", 200);
            result.put("message", "Token valid");
            result.put("userId", Long.parseLong(claims.getSub()));
            result.put("username", claims.getUsername());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            result.put("code", 500);
            result.put("message", "Verify failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(result);
        }
    }
}