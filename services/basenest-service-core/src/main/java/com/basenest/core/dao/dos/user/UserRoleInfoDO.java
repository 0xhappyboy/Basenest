package com.basenest.core.dao.dos.user;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.time.LocalDateTime;

/**
 * @ClassName UserRoleInfoDO
 * @Description User role table DO
 * @Author happyboy
 * @Date 2026/11/11
 * @Version 1.0
 */
@Data
@ToString
@NoArgsConstructor
public class UserRoleInfoDO {
    private Long id;
    private Long tenantId;
    private String name;
    private String nameEn;
    private String code;
    private String description;
    private String descriptionEn;
    private Integer isSystem;
    private Integer status;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}