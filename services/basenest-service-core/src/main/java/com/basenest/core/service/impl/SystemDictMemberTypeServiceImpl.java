package com.basenest.core.service.impl;

import com.basenest.core.dao.dos.system.SystemDictMemberTypeDO;
import com.basenest.core.dao.mapper.system.SystemDictMemberTypeMapper;
import com.basenest.core.service.ISystemDictMemberTypeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * @ClassName SystemDictMemberTypeServiceImpl
 * @Description System dictionary member type service impl
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@Service
@Transactional
public class SystemDictMemberTypeServiceImpl implements ISystemDictMemberTypeService {

    @Autowired
    private SystemDictMemberTypeMapper systemDictMemberTypeMapper;

    @Override
    public Long addType(SystemDictMemberTypeDO systemDictMemberTypeDO) {
        systemDictMemberTypeMapper.insert(systemDictMemberTypeDO);
        return systemDictMemberTypeDO.getId();
    }

    @Override
    public SystemDictMemberTypeDO getTypeById(Long id) {
        return systemDictMemberTypeMapper.selectById(id);
    }

    @Override
    public SystemDictMemberTypeDO getTypeByCode(String code) {
        return systemDictMemberTypeMapper.selectByCode(code);
    }

    @Override
    public List<SystemDictMemberTypeDO> getAllTypes() {
        return systemDictMemberTypeMapper.selectAll();
    }

    @Override
    public List<SystemDictMemberTypeDO> getTypesByStatus(Integer status) {
        return systemDictMemberTypeMapper.selectByStatus(status);
    }

    @Override
    public boolean updateType(SystemDictMemberTypeDO systemDictMemberTypeDO) {
        return systemDictMemberTypeMapper.update(systemDictMemberTypeDO) > 0;
    }

    @Override
    public boolean deleteType(Long id) {
        return systemDictMemberTypeMapper.delete(id) > 0;
    }
}