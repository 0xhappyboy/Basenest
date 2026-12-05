package com.basenest.core.dao.dos.system;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.time.LocalDateTime;

/**
 * @ClassName SystemWorkingModelDO
 * @Description Working model table DO (exposed vendor-model pairs)
 * @Author happyboy
 * @Date 2026/12/6
 * @Version 1.0
 */
@Data
@ToString
@NoArgsConstructor
@AllArgsConstructor
public class SystemWorkingModelDO {
    private Long id;
    private Long vendorId;
    private Long modelId;
    private String apiKey;
    private Integer sortOrder;
    private Integer status;
    private Integer isDeleted;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}