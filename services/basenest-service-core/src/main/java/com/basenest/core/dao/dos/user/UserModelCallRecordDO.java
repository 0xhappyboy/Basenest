package com.basenest.core.dao.dos.user;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * @ClassName UserModelCallRecordDO
 * @Description User model call record table DO
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@Data
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class UserModelCallRecordDO {
    private Long id;
    private Long userId;
    private Long tenantId;
    private Long applicationId;
    private Long vendorId;
    private Long modelId;
    private String modality;
    private String billingUnit;
    private Long usageValue;
    private BigDecimal unitPriceUsd;
    private BigDecimal totalCostUsd;
    private Long creditCost;
    private Integer success;
    private String requestId;
    private LocalDateTime callTime;
    private Integer status;
    private Integer isDeleted;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}