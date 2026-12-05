package com.basenest.core.service.impl;

import com.basenest.core.dao.dos.system.SystemDictModelBillingUnitDO;
import com.basenest.core.dao.mapper.system.SystemDictModelBillingUnitMapper;
import com.basenest.core.service.ISystemDictModelBillingUnitService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * @ClassName SystemDictModelBillingUnitServiceImpl
 * @Description Model billing unit dictionary service impl
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@Service
@Transactional
public class SystemDictModelBillingUnitServiceImpl implements ISystemDictModelBillingUnitService {

    @Autowired
    private SystemDictModelBillingUnitMapper systemDictModelBillingUnitMapper;

    @Override
    public Long addUnit(SystemDictModelBillingUnitDO unit) {
        if (unit.getStatus() == null) unit.setStatus(1);
        if (unit.getIsDeleted() == null) unit.setIsDeleted(0);
        if (unit.getSortOrder() == null) unit.setSortOrder(0);
        systemDictModelBillingUnitMapper.insert(unit);
        return unit.getId();
    }

    @Override
    public SystemDictModelBillingUnitDO getUnitById(Long id) {
        return systemDictModelBillingUnitMapper.selectById(id);
    }

    @Override
    public List<SystemDictModelBillingUnitDO> getAllUnits() {
        return systemDictModelBillingUnitMapper.selectAll();
    }

    @Override
    public List<SystemDictModelBillingUnitDO> getUnitsByModality(String modality) {
        return systemDictModelBillingUnitMapper.selectByModality(modality);
    }

    @Override
    public boolean updateUnit(SystemDictModelBillingUnitDO unit) {
        return systemDictModelBillingUnitMapper.update(unit) > 0;
    }

    @Override
    public boolean deleteUnit(Long id) {
        return systemDictModelBillingUnitMapper.delete(id) > 0;
    }
}