package com.basenest.core.dao.dos.user;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * @ClassName UserIntegralRechargeRecordDO
 * @Description User integral recharge record table DO
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@Data
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class UserIntegralRechargeRecordDO {
    private Long id;
    private String recordNo;
    private Long userId;
    private Long tenantId;
    private Long integral;
    private BigDecimal amount;
    private String currency;
    private String paymentMethod;
    private String transactionId;
    private Integer status;
    private Integer isDeleted;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}