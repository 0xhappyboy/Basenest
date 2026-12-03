package com.basenest.core.dao.dos.system;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.time.LocalDateTime;

/**
 * @ClassName SystemDeptDO
 * @Description System department table DO
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
@Data
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class SystemDeptDO {
    private Long id;
    private Long parentId;
    private String name;
    private String nameEn;
    private String code;
    private String leader;
    private String phone;
    private String email;
    private Integer sortOrder;
    private Integer status;
    private Integer isDeleted;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}