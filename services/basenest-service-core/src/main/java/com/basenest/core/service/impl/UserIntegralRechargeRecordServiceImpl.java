package com.basenest.core.service.impl;

import com.basenest.core.dao.dos.user.UserIntegralRechargeRecordDO;
import com.basenest.core.dao.mapper.user.UserIntegralRechargeRecordMapper;
import com.basenest.core.service.IUserIntegralRechargeRecordService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * @ClassName UserIntegralRechargeRecordServiceImpl
 * @Description User integral recharge record service impl
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@Service
@Transactional
public class UserIntegralRechargeRecordServiceImpl implements IUserIntegralRechargeRecordService {

    @Autowired
    private UserIntegralRechargeRecordMapper userIntegralRechargeRecordMapper;

    @Override
    public Long addRecord(UserIntegralRechargeRecordDO userIntegralRechargeRecordDO) {
        userIntegralRechargeRecordMapper.insert(userIntegralRechargeRecordDO);
        return userIntegralRechargeRecordDO.getId();
    }

    @Override
    public UserIntegralRechargeRecordDO getRecordById(Long id) {
        return userIntegralRechargeRecordMapper.selectById(id);
    }

    @Override
    public List<UserIntegralRechargeRecordDO> getAllRecords() {
        return userIntegralRechargeRecordMapper.selectAll();
    }

    @Override
    public List<UserIntegralRechargeRecordDO> getRecordsByUserId(Long userId) {
        return userIntegralRechargeRecordMapper.selectByUserId(userId);
    }

    @Override
    public List<UserIntegralRechargeRecordDO> getRecordsByTenantId(Long tenantId) {
        return userIntegralRechargeRecordMapper.selectByTenantId(tenantId);
    }

    @Override
    public boolean updateRecord(UserIntegralRechargeRecordDO userIntegralRechargeRecordDO) {
        return userIntegralRechargeRecordMapper.update(userIntegralRechargeRecordDO) > 0;
    }

    @Override
    public boolean deleteRecord(Long id) {
        return userIntegralRechargeRecordMapper.delete(id) > 0;
    }
}