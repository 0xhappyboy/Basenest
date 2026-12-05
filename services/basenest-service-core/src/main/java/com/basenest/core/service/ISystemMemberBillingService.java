package com.basenest.core.service;

import com.basenest.core.dao.dos.system.SystemMemberBillingDO;

import java.util.List;

public interface ISystemMemberBillingService {
    Long addBilling(SystemMemberBillingDO systemMemberBillingDO);

    SystemMemberBillingDO getBillingById(Long id);

    List<SystemMemberBillingDO> getAllBillings();

    List<SystemMemberBillingDO> getBillingsByStatus(Integer status);

    List<SystemMemberBillingDO> getBillingsByMemberTypeId(Long memberTypeId);

    boolean updateBilling(SystemMemberBillingDO systemMemberBillingDO);

    boolean deleteBilling(Long id);
}