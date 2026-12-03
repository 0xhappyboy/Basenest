package com.basenest.core.dao.dos.system;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.time.LocalDateTime;

/**
 * @ClassName SystemJobTitleDO
 * @Description System job title table DO
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
@Data
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class SystemJobTitleDO {
    private Long id;
    private String name;
    private String nameEn;
    private String code;
    private Integer level;
    private String description;
    private String descriptionEn;
    private Integer sortOrder;
    private Integer status;
    private Integer isDeleted;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}