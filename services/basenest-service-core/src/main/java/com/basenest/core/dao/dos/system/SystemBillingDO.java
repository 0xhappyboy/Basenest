package com.basenest.core.dao.dos.system;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * @ClassName SystemBillingDO
 * @Description System billing table DO (credit billing per model unit)
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@Data
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class SystemBillingDO {
    private Long id;
    private Long vendorId;
    private Long modelId;
    private Long billingUnitId;
    private BigDecimal creditAmount;
    private Integer status;
    private Integer isDeleted;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}