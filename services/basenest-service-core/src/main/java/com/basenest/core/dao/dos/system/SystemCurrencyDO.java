package com.basenest.core.dao.dos.system;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.time.LocalDateTime;

/**
 * @ClassName SystemCurrencyDO
 * @Description Fiat currency table DO
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@Data
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class SystemCurrencyDO {
    private Long id;
    private String currencyCode;
    private String currencyName;
    private String currencyNameEn;
    private String symbol;
    private Integer status;
    private Integer isDeleted;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}