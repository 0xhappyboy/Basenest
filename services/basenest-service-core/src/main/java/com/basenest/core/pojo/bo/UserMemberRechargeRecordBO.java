package com.basenest.core.bo.user;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * @ClassName UserMemberRechargeRecordBO
 * @Description User member recharge record business object with member type dictionary info
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@Data
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class UserMemberRechargeRecordBO {
    private Long id;
    private String recordNo;
    private Long userId;
    private Long tenantId;
    private Long memberTypeId;
    private String memberTypeCode;
    private String memberTypeName;
    private String memberTypeNameEn;
    private Integer durationDays;
    private BigDecimal amount;
    private String currency;
    private String paymentMethod;
    private String transactionId;
    private Integer status;
    private Integer isDeleted;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}