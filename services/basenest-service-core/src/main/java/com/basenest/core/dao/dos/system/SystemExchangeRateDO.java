package com.basenest.core.dao.dos.system;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * @ClassName SystemExchangeRateDO
 * @Description Exchange rate table DO (fiat to credit)
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@Data
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class SystemExchangeRateDO {
    private Long id;
    private Long currencyId;
    private BigDecimal creditAmount;
    private BigDecimal fiatAmount;
    private Integer status;
    private Integer isDeleted;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}