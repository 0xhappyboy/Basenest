package com.basenest.core.annotations.aspects;

import com.basenest.core.annotations.SystemOperationLog;
import com.basenest.core.dao.dos.system.SystemOperationLogDO;
import com.basenest.core.dao.dos.system.SystemUserDO;
import com.basenest.core.pojo.bo.JwtClaims;
import com.basenest.core.service.ISystemOperationLogService;
import com.basenest.core.service.ISystemUserService;
import com.basenest.core.service.ITokenService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.lang.reflect.Method;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.stream.Collectors;

@Component
public class OperationLogRecorder {

    private static final Logger logger = LogManager.getLogger(OperationLogRecorder.class);

    @Autowired
    private ISystemOperationLogService systemOperationLogService;

    @Autowired
    private ISystemUserService systemUserService;

    @Autowired
    private ITokenService tokenService;

    @Async
    public void saveLog(ProceedingJoinPoint joinPoint, SystemOperationLog systemOperationLog, Throwable error, long duration, HttpServletRequest request) {
        try {
            SystemOperationLogDO log = new SystemOperationLogDO();
            MethodSignature signature = (MethodSignature) joinPoint.getSignature();
            Method method = signature.getMethod();
            log.setMethod(method.getDeclaringClass().getName() + "." + method.getName());
            log.setModule(systemOperationLog.module());
            log.setOperation(systemOperationLog.operation());
            log.setParams(truncate(serializeArgs(joinPoint.getArgs()), 2000));
            log.setStatus(error == null ? 1 : 0);
            log.setErrorMsg(error != null ? truncate(error.getMessage(), 2000) : null);
            log.setDurationMs((int) duration);
            log.setCreateTime(LocalDateTime.now());
            if (request != null) {
                log.setIpAddress(getClientIp(request));
                log.setUserAgent(truncate(request.getHeader("User-Agent"), 512));
                String token = extractToken(request);
                System.out.println("Extracted token: " + (token != null ? "present" : "null"));
                if (token != null) {
                    try {
                        JwtClaims claims = tokenService.parseToken(token);
                        System.out.println("Parsed claims: " + claims);
                        if (claims != null && !tokenService.isTokenExpired(claims)) {
                            log.setUserId(Long.parseLong(claims.getSub()));
                            SystemUserDO user = systemUserService.getUserById(log.getUserId());
                            if (user != null) {
                                log.setUsername(user.getUsername());
                            } else {
                                log.setUsername(claims.getUsername());
                            }
                        }
                    } catch (Exception e) {
                        System.out.println("Failed to parse token: " + e.getMessage());
                        e.printStackTrace();
                    }
                }
            }
            if (log.getUserId() == null) {
                log.setUserId(0L);
            }
            if (log.getUsername() == null || log.getUsername().isEmpty()) {
                log.setUsername("unknown");
            }
            systemOperationLogService.addLog(log);
            System.out.println("Operation log saved: " + method.getDeclaringClass().getSimpleName() + "." + method.getName()
                    + " module=" + systemOperationLog.module() + " operation=" + systemOperationLog.operation()
                    + " user=" + log.getUsername() + " status=" + log.getStatus() + " duration=" + duration + "ms");
        } catch (Exception e) {
            System.out.println("Failed to save operation log: " + e.getMessage());
            e.printStackTrace();
        }
    }

    private String extractToken(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }
        return null;
    }

    private String serializeArgs(Object[] args) {
        if (args == null || args.length == 0) return "";
        return Arrays.stream(args)
                .map(this::safeToString)
                .collect(Collectors.joining(", "));
    }

    private String safeToString(Object obj) {
        if (obj == null) return "null";
        if (obj instanceof MultipartFile) return "[file]";
        if (obj instanceof HttpServletRequest) return "[request]";
        if (obj instanceof HttpServletResponse) return "[response]";
        try {
            return obj.toString();
        } catch (Exception e) {
            return "[unserializable]";
        }
    }

    private String truncate(String str, int maxLength) {
        if (str == null) return null;
        return str.length() <= maxLength ? str : str.substring(0, maxLength);
    }

    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip != null && !ip.isEmpty() && !"unknown".equalsIgnoreCase(ip)) {
            return ip.split(",")[0].trim();
        }
        ip = request.getHeader("X-Real-IP");
        if (ip != null && !ip.isEmpty() && !"unknown".equalsIgnoreCase(ip)) {
            return ip;
        }
        return request.getRemoteAddr();
    }
}