package com.basenest.core.pojo.bo;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.util.List;

/**
 * @ClassName UserLlmUsageStatsBO
 * @Description User LLM usage statistics BO
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@Data
@ToString
@NoArgsConstructor
public class UserLlmUsageStatsBO {
    private Long totalUsers;
    private Long totalCalls;
    private Long totalTokens;
    private Long totalDurationMs;
    private Long successCalls;
    private Long failCalls;
    private Double successRate;
    private Double avgDurationMs;
    private Double avgTokensPerCall;
    private Long chatCalls;
    private Long chatTokens;
    private Long imageCalls;
    private Long imageTokens;
    private Long audioCalls;
    private Long audioTokens;
    private Long videoCalls;
    private Long videoTokens;
    private List<ProviderStatBO> providerStats;
    private List<ModelStatBO> modelStats;
    private List<DailyStatBO> dailyStats;
    private List<HourlyStatBO> hourlyStats;
}