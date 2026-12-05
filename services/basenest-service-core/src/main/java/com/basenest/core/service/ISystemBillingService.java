package com.basenest.core.service;

import com.basenest.core.dao.dos.system.SystemBillingDO;

import java.util.List;

public interface ISystemBillingService {
    Long addBilling(SystemBillingDO billing);

    SystemBillingDO getBillingById(Long id);

    List<SystemBillingDO> getAllBillings();

    List<SystemBillingDO> getBillingsByVendorId(Long vendorId);

    List<SystemBillingDO> getBillingsByModelId(Long modelId);

    List<SystemBillingDO> getBillingsByVendorAndModel(Long vendorId, Long modelId);

    boolean updateBilling(SystemBillingDO billing);

    boolean deleteBilling(Long id);
}