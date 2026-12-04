package com.basenest.core.dao.dos.system;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * @ClassName SystemDictMemberTypeDO
 * @Description System dictionary member type table DO
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@Data
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class SystemDictMemberTypeDO {
    private Long id;
    private String code;
    private String name;
    private String nameEn;
    private Integer durationDays;
    private BigDecimal price;
    private String currency;
    private Integer sortOrder;
    private Integer status;
    private Integer isDeleted;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}