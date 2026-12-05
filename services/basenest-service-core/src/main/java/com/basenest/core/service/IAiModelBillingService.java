package com.basenest.core.service;

import com.basenest.core.dao.dos.ai.AiModelBillingDO;

import java.util.List;

public interface IAiModelBillingService {
    Long addBilling(AiModelBillingDO billing);

    AiModelBillingDO getBillingById(Long id);

    List<AiModelBillingDO> getAllBillings();

    List<AiModelBillingDO> getBillingsByVendorId(Long vendorId);

    List<AiModelBillingDO> getBillingsByModelId(Long modelId);

    List<AiModelBillingDO> getBillingsByVendorAndModel(Long vendorId, Long modelId);

    boolean updateBilling(AiModelBillingDO billing);

    boolean deleteBilling(Long id);
}