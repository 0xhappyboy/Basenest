package com.basenest.core.pojo.bo;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.time.LocalDateTime;
import java.util.List;

/**
 * @ClassName UserLlmUsageDetailBO
 * @Description User LLM usage detail BO with aggregated data per user
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@Data
@ToString
@NoArgsConstructor
public class UserLlmUsageDetailBO {
    private Long userId;
    private String username;
    private String nickname;
    private String email;
    private String phone;
    private Integer userStatus;
    private LocalDateTime userCreateTime;
    private LocalDateTime lastLoginTime;
    private Long tenantId;
    private String tenantName;
    private String tenantNameEn;
    private String tenantCode;
    private Integer tenantStatus;
    private Long applicationId;
    private String appName;
    private String appNameEn;
    private String appKey;
    private String appCode;
    private String platform;
    private String appType;
    private Integer appStatus;
    private Long totalCalls;
    private Long totalTokens;
    private Long chatCalls;
    private Long chatTokens;
    private Long imageCalls;
    private Long imageTokens;
    private Long audioCalls;
    private Long audioTokens;
    private Long videoCalls;
    private Long videoTokens;
    private Long successCalls;
    private Long failCalls;
    private Long totalDurationMs;
    private Double avgDurationMs;
    private List<UsageRecordBO> recentUsages;
}