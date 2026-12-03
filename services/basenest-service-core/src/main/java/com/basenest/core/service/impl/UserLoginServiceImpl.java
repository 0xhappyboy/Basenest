package com.basenest.core.service.impl;

import com.basenest.core.dao.dos.user.UserLoginDO;
import com.basenest.core.dao.mapper.user.UserLoginMapper;
import com.basenest.core.service.IUserLoginService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * @ClassName UserLoginServiceImpl
 * @Description User login service impl
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
@Service
@Transactional
public class UserLoginServiceImpl implements IUserLoginService {

    @Autowired
    private UserLoginMapper userLoginMapper;

    @Override
    public Long addLoginRecord(UserLoginDO loginRecord) {
        if (loginRecord.getStatus() == null) loginRecord.setStatus(1);
        userLoginMapper.insert(loginRecord);
        return loginRecord.getId();
    }

    @Override
    public UserLoginDO getLoginRecordById(Long id) {
        return userLoginMapper.selectById(id);
    }

    @Override
    public UserLoginDO getLoginRecordByToken(String token) {
        return userLoginMapper.selectByToken(token);
    }

    @Override
    public List<UserLoginDO> getLoginRecordsByUserId(Long userId) {
        return userLoginMapper.selectByUserId(userId);
    }

    @Override
    public List<UserLoginDO> getActiveLoginRecordsByUserId(Long userId) {
        return userLoginMapper.selectActiveByUserId(userId);
    }

    @Override
    public boolean invalidateLoginRecord(Long id) {
        return userLoginMapper.updateStatus(id, 0) > 0;
    }

    @Override
    public int deleteExpiredRecords(LocalDateTime expireTime) {
        return userLoginMapper.deleteExpired(expireTime);
    }

    @Override
    public boolean deleteLoginRecordsByUserId(Long userId) {
        return userLoginMapper.deleteByUserId(userId) > 0;
    }

    @Override
    public boolean isTokenValid(String token) {
        UserLoginDO record = userLoginMapper.selectByToken(token);
        if (record == null) {
            return false;
        }
        // Check status
        if (record.getStatus() == null || record.getStatus() != 1) {
            return false;
        }
        // Check expire time
        if (record.getExpireTime() == null || record.getExpireTime().isBefore(LocalDateTime.now())) {
            return false;
        }
        return true;
    }

    @Override
    public boolean isTokenExpired(String token) {
        UserLoginDO record = userLoginMapper.selectByToken(token);
        if (record == null) {
            return true;
        }
        // Check status
        if (record.getStatus() == null || record.getStatus() != 1) {
            return true;
        }
        // Check expire time
        if (record.getExpireTime() == null || record.getExpireTime().isBefore(LocalDateTime.now())) {
            return true;
        }
        return false;
    }
}