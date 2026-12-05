package com.basenest.core.service.impl;

import com.basenest.core.dao.dos.system.SystemMemberBillingDO;
import com.basenest.core.dao.mapper.system.SystemMemberBillingMapper;
import com.basenest.core.service.ISystemMemberBillingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * @ClassName SystemMemberBillingServiceImpl
 * @Description System member billing service impl
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@Service
@Transactional
public class SystemMemberBillingServiceImpl implements ISystemMemberBillingService {

    @Autowired
    private SystemMemberBillingMapper systemMemberBillingMapper;

    @Override
    public Long addBilling(SystemMemberBillingDO systemMemberBillingDO) {
        systemMemberBillingMapper.insert(systemMemberBillingDO);
        return systemMemberBillingDO.getId();
    }

    @Override
    public SystemMemberBillingDO getBillingById(Long id) {
        return systemMemberBillingMapper.selectById(id);
    }

    @Override
    public List<SystemMemberBillingDO> getAllBillings() {
        return systemMemberBillingMapper.selectAll();
    }

    @Override
    public List<SystemMemberBillingDO> getBillingsByStatus(Integer status) {
        return systemMemberBillingMapper.selectByStatus(status);
    }

    @Override
    public List<SystemMemberBillingDO> getBillingsByMemberTypeId(Long memberTypeId) {
        return systemMemberBillingMapper.selectByMemberTypeId(memberTypeId);
    }

    @Override
    public boolean updateBilling(SystemMemberBillingDO systemMemberBillingDO) {
        return systemMemberBillingMapper.update(systemMemberBillingDO) > 0;
    }

    @Override
    public boolean deleteBilling(Long id) {
        return systemMemberBillingMapper.delete(id) > 0;
    }
}