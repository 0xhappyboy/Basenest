package com.basenest.core.pojo.bo;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.time.LocalDateTime;

/**
 * @ClassName UsageRecordBO
 * @Description Single usage record BO
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@Data
@ToString
@NoArgsConstructor
public class UsageRecordBO {
    private Long id;
    private String kind;
    private String providerCode;
    private String modelId;
    private Long tokens;
    private String usageType;
    private Integer durationMs;
    private Integer success;
    private LocalDateTime createdAt;
}