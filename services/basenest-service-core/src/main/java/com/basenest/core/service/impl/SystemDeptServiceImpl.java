package com.basenest.core.service.impl;

import com.basenest.core.dao.dos.system.SystemDeptDO;
import com.basenest.core.dao.mapper.system.SystemDeptMapper;
import com.basenest.core.service.ISystemDeptService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * @ClassName SystemDeptServiceImpl
 * @Description System department service impl
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
@Service
@Transactional
public class SystemDeptServiceImpl implements ISystemDeptService {

    @Autowired
    private SystemDeptMapper systemDeptMapper;

    @Override
    public Long addDept(SystemDeptDO dept) {
        SystemDeptDO existing = systemDeptMapper.selectByCode(dept.getCode());
        if (existing != null) {
            throw new IllegalArgumentException("Department code already exists: " + dept.getCode());
        }
        if (dept.getParentId() == null) dept.setParentId(0L);
        if (dept.getStatus() == null) dept.setStatus(1);
        if (dept.getIsDeleted() == null) dept.setIsDeleted(0);
        if (dept.getSortOrder() == null) dept.setSortOrder(0);
        systemDeptMapper.insert(dept);
        return dept.getId();
    }

    @Override
    public SystemDeptDO getDeptById(Long id) {
        return systemDeptMapper.selectById(id);
    }

    @Override
    public SystemDeptDO getDeptByCode(String code) {
        return systemDeptMapper.selectByCode(code);
    }

    @Override
    public List<SystemDeptDO> getAllDepts() {
        return systemDeptMapper.selectAll();
    }

    @Override
    public List<SystemDeptDO> getDeptsByParentId(Long parentId) {
        return systemDeptMapper.selectByParentId(parentId);
    }

    @Override
    public boolean updateDept(SystemDeptDO dept) {
        return systemDeptMapper.update(dept) > 0;
    }

    @Override
    public boolean deleteDept(Long id) {
        return systemDeptMapper.delete(id) > 0;
    }
}