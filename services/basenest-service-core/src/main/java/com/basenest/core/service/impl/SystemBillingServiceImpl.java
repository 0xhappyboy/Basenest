package com.basenest.core.service.impl;

import com.basenest.core.dao.dos.system.SystemBillingDO;
import com.basenest.core.dao.mapper.system.SystemBillingMapper;
import com.basenest.core.service.ISystemBillingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * @ClassName SystemBillingServiceImpl
 * @Description System billing service impl
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@Service
@Transactional
public class SystemBillingServiceImpl implements ISystemBillingService {

    @Autowired
    private SystemBillingMapper systemBillingMapper;

    @Override
    public Long addBilling(SystemBillingDO billing) {
        if (billing.getStatus() == null) billing.setStatus(1);
        if (billing.getIsDeleted() == null) billing.setIsDeleted(0);
        systemBillingMapper.insert(billing);
        return billing.getId();
    }

    @Override
    public SystemBillingDO getBillingById(Long id) {
        return systemBillingMapper.selectById(id);
    }

    @Override
    public List<SystemBillingDO> getAllBillings() {
        return systemBillingMapper.selectAll();
    }

    @Override
    public List<SystemBillingDO> getBillingsByVendorId(Long vendorId) {
        return systemBillingMapper.selectByVendorId(vendorId);
    }

    @Override
    public List<SystemBillingDO> getBillingsByModelId(Long modelId) {
        return systemBillingMapper.selectByModelId(modelId);
    }

    @Override
    public List<SystemBillingDO> getBillingsByVendorAndModel(Long vendorId, Long modelId) {
        return systemBillingMapper.selectByVendorAndModel(vendorId, modelId);
    }

    @Override
    public boolean updateBilling(SystemBillingDO billing) {
        return systemBillingMapper.update(billing) > 0;
    }

    @Override
    public boolean deleteBilling(Long id) {
        return systemBillingMapper.delete(id) > 0;
    }
}