package com.basenest.core.service.impl;

import com.basenest.core.bo.user.UserMemberRechargeRecordBO;
import com.basenest.core.dao.dos.user.UserMemberRechargeRecordDO;
import com.basenest.core.dao.mapper.user.UserMemberRechargeRecordMapper;
import com.basenest.core.service.IUserMemberRechargeRecordService;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * @ClassName UserMemberRechargeRecordServiceImpl
 * @Description User member recharge record service impl
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@Service
@Transactional
public class UserMemberRechargeRecordServiceImpl implements IUserMemberRechargeRecordService {

    @Autowired
    private UserMemberRechargeRecordMapper userMemberRechargeRecordMapper;

    @Override
    public Long addRecord(UserMemberRechargeRecordDO userMemberRechargeRecordDO) {
        userMemberRechargeRecordMapper.insert(userMemberRechargeRecordDO);
        return userMemberRechargeRecordDO.getId();
    }

    @Override
    public UserMemberRechargeRecordBO getRecordById(Long id) {
        UserMemberRechargeRecordDO recordDO = userMemberRechargeRecordMapper.selectById(id);
        return convertToBO(recordDO);
    }

    @Override
    public List<UserMemberRechargeRecordBO> getAllRecords() {
        List<UserMemberRechargeRecordDO> recordDOList = userMemberRechargeRecordMapper.selectAll();
        return recordDOList.stream().map(this::convertToBO).collect(Collectors.toList());
    }

    @Override
    public List<UserMemberRechargeRecordBO> getRecordsByUserId(Long userId) {
        List<UserMemberRechargeRecordDO> recordDOList = userMemberRechargeRecordMapper.selectByUserId(userId);
        return recordDOList.stream().map(this::convertToBO).collect(Collectors.toList());
    }

    @Override
    public List<UserMemberRechargeRecordBO> getRecordsByTenantId(Long tenantId) {
        List<UserMemberRechargeRecordDO> recordDOList = userMemberRechargeRecordMapper.selectByTenantId(tenantId);
        return recordDOList.stream().map(this::convertToBO).collect(Collectors.toList());
    }

    @Override
    public boolean updateRecord(UserMemberRechargeRecordDO userMemberRechargeRecordDO) {
        return userMemberRechargeRecordMapper.update(userMemberRechargeRecordDO) > 0;
    }

    @Override
    public boolean deleteRecord(Long id) {
        return userMemberRechargeRecordMapper.delete(id) > 0;
    }

    private UserMemberRechargeRecordBO convertToBO(UserMemberRechargeRecordDO recordDO) {
        if (recordDO == null) {
            return null;
        }
        UserMemberRechargeRecordBO recordBO = new UserMemberRechargeRecordBO();
        BeanUtils.copyProperties(recordDO, recordBO);
        return recordBO;
    }
}