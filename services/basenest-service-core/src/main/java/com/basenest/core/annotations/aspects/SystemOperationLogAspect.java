package com.basenest.core.annotations.aspects;

import com.basenest.core.annotations.SystemOperationLog;
import jakarta.servlet.http.HttpServletRequest;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

/**
 * @ClassName SystemOperationLogAspect
 * @Description
 * @Author happyboy
 * @Date 2026/12/5 00:26
 * @Version 1.0
 */
@Aspect
@Component
public class SystemOperationLogAspect {

    @Autowired
    private OperationLogRecorder operationLogRecorder;

    @Around("@annotation(com.basenest.core.annotations.SystemOperationLog)")
    public Object around(ProceedingJoinPoint joinPoint) throws Throwable {
        SystemOperationLog systemOperationLog = ((org.aspectj.lang.reflect.MethodSignature) joinPoint.getSignature())
                .getMethod()
                .getAnnotation(SystemOperationLog.class);
        long startTime = System.currentTimeMillis();
        Throwable error = null;
        try {
            return joinPoint.proceed();
        } catch (Throwable t) {
            error = t;
            throw t;
        } finally {
            long duration = System.currentTimeMillis() - startTime;
            ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            HttpServletRequest request = attrs != null ? attrs.getRequest() : null;
            operationLogRecorder.saveLog(joinPoint, systemOperationLog, error, duration, request);
        }
    }
}