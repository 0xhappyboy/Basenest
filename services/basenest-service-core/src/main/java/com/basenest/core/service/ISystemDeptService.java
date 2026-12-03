package com.basenest.core.service;

import com.basenest.core.dao.dos.system.SystemDeptDO;

import java.util.List;

/**
 * @ClassName ISystemDeptService
 * @Description System department service
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
public interface ISystemDeptService {
    Long addDept(SystemDeptDO dept);

    SystemDeptDO getDeptById(Long id);

    SystemDeptDO getDeptByCode(String code);

    List<SystemDeptDO> getAllDepts();

    List<SystemDeptDO> getDeptsByParentId(Long parentId);

    boolean updateDept(SystemDeptDO dept);

    boolean deleteDept(Long id);
}