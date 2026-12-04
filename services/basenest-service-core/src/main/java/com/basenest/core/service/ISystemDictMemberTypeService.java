package com.basenest.core.service;

import com.basenest.core.dao.dos.system.SystemDictMemberTypeDO;

import java.util.List;

public interface ISystemDictMemberTypeService {
    Long addType(SystemDictMemberTypeDO systemDictMemberTypeDO);

    SystemDictMemberTypeDO getTypeById(Long id);

    SystemDictMemberTypeDO getTypeByCode(String code);

    List<SystemDictMemberTypeDO> getAllTypes();

    List<SystemDictMemberTypeDO> getTypesByStatus(Integer status);

    boolean updateType(SystemDictMemberTypeDO systemDictMemberTypeDO);

    boolean deleteType(Long id);
}