package com.basenest.core.dao.dos.system;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * @ClassName SystemMemberBillingDO
 * @Description System member billing table DO
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@Data
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class SystemMemberBillingDO {
    private Long id;
    private Long memberTypeId;
    private String memberTypeCode;
    private String currencyCode;
    private BigDecimal price;
    private Integer creditAmount;
    private Integer sortOrder;
    private Integer status;
    private Integer isDeleted;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}