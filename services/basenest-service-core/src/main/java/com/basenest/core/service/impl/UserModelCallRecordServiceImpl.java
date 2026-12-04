package com.basenest.core.service.impl;

import com.basenest.core.dao.dos.user.UserModelCallRecordDO;
import com.basenest.core.dao.mapper.user.UserModelCallRecordMapper;
import com.basenest.core.service.IUserModelCallRecordService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * @ClassName UserModelCallRecordServiceImpl
 * @Description User model call record service impl
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@Service
@Transactional
public class UserModelCallRecordServiceImpl implements IUserModelCallRecordService {

    @Autowired
    private UserModelCallRecordMapper userModelCallRecordMapper;

    @Override
    public Long addRecord(UserModelCallRecordDO userModelCallRecordDO) {
        userModelCallRecordMapper.insert(userModelCallRecordDO);
        return userModelCallRecordDO.getId();
    }

    @Override
    public UserModelCallRecordDO getRecordById(Long id) {
        return userModelCallRecordMapper.selectById(id);
    }

    @Override
    public List<UserModelCallRecordDO> getAllRecords() {
        return userModelCallRecordMapper.selectAll();
    }

    @Override
    public List<UserModelCallRecordDO> getRecordsByUserId(Long userId) {
        return userModelCallRecordMapper.selectByUserId(userId);
    }

    @Override
    public List<UserModelCallRecordDO> getRecordsByApplicationId(Long applicationId) {
        return userModelCallRecordMapper.selectByApplicationId(applicationId);
    }

    @Override
    public List<UserModelCallRecordDO> getRecordsByModelId(Long modelId) {
        return userModelCallRecordMapper.selectByModelId(modelId);
    }

    @Override
    public boolean updateRecord(UserModelCallRecordDO userModelCallRecordDO) {
        return userModelCallRecordMapper.update(userModelCallRecordDO) > 0;
    }

    @Override
    public boolean deleteRecord(Long id) {
        return userModelCallRecordMapper.delete(id) > 0;
    }
}