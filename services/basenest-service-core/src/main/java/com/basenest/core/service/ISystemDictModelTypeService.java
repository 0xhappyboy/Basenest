package com.basenest.core.service;

import com.basenest.core.dao.dos.system.SystemDictModelTypeDO;

import java.util.List;

public interface ISystemDictModelTypeService {
    Long addType(SystemDictModelTypeDO systemDictModelTypeDO);

    SystemDictModelTypeDO getTypeById(Long id);

    SystemDictModelTypeDO getTypeByCode(String code);

    List<SystemDictModelTypeDO> getAllTypes();

    List<SystemDictModelTypeDO> getTypesByStatus(Integer status);

    boolean updateType(SystemDictModelTypeDO systemDictModelTypeDO);

    boolean deleteType(Long id);
}