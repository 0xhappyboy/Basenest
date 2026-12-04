package com.basenest.core.dao.dos.system;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.time.LocalDateTime;

/**
 * @ClassName SystemOperationLogDO
 * @Description System operation log table DO
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@Data
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class SystemOperationLogDO {
    private Long id;
    private Long userId;
    private String username;
    private String module;
    private String operation;
    private String method;
    private String params;
    private String result;
    private String ipAddress;
    private String userAgent;
    private Integer status;
    private String errorMsg;
    private Integer durationMs;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}