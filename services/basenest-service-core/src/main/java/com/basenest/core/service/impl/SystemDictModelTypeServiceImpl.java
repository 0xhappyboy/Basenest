package com.basenest.core.service.impl;

import com.basenest.core.dao.dos.system.SystemDictModelTypeDO;
import com.basenest.core.dao.mapper.system.SystemDictModelTypeMapper;
import com.basenest.core.service.ISystemDictModelTypeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * @ClassName SystemDictModelTypeServiceImpl
 * @Description System dictionary model type service impl
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@Service
@Transactional
public class SystemDictModelTypeServiceImpl implements ISystemDictModelTypeService {

    @Autowired
    private SystemDictModelTypeMapper systemDictModelTypeMapper;

    @Override
    public Long addType(SystemDictModelTypeDO systemDictModelTypeDO) {
        systemDictModelTypeMapper.insert(systemDictModelTypeDO);
        return systemDictModelTypeDO.getId();
    }

    @Override
    public SystemDictModelTypeDO getTypeById(Long id) {
        return systemDictModelTypeMapper.selectById(id);
    }

    @Override
    public SystemDictModelTypeDO getTypeByCode(String code) {
        return systemDictModelTypeMapper.selectByCode(code);
    }

    @Override
    public List<SystemDictModelTypeDO> getAllTypes() {
        return systemDictModelTypeMapper.selectAll();
    }

    @Override
    public List<SystemDictModelTypeDO> getTypesByStatus(Integer status) {
        return systemDictModelTypeMapper.selectByStatus(status);
    }

    @Override
    public boolean updateType(SystemDictModelTypeDO systemDictModelTypeDO) {
        return systemDictModelTypeMapper.update(systemDictModelTypeDO) > 0;
    }

    @Override
    public boolean deleteType(Long id) {
        return systemDictModelTypeMapper.delete(id) > 0;
    }
}