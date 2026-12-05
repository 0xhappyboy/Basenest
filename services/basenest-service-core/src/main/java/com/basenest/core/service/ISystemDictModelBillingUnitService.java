package com.basenest.core.service;

import com.basenest.core.dao.dos.system.SystemDictModelBillingUnitDO;

import java.util.List;

public interface ISystemDictModelBillingUnitService {
    Long addUnit(SystemDictModelBillingUnitDO unit);

    SystemDictModelBillingUnitDO getUnitById(Long id);

    List<SystemDictModelBillingUnitDO> getAllUnits();

    List<SystemDictModelBillingUnitDO> getUnitsByModality(String modality);

    boolean updateUnit(SystemDictModelBillingUnitDO unit);

    boolean deleteUnit(Long id);
}