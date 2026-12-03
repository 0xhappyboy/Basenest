package com.basenest.core.service.impl;

import com.basenest.core.dao.dos.system.SystemUserLoginDO;
import com.basenest.core.dao.mapper.system.SystemUserLoginMapper;
import com.basenest.core.service.ISystemUserLoginService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * @ClassName SystemUserLoginServiceImpl
 * @Description System user login service impl
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
@Service
@Transactional
public class SystemUserLoginServiceImpl implements ISystemUserLoginService {

    @Autowired
    private SystemUserLoginMapper systemUserLoginMapper;

    @Override
    public Long addLoginRecord(SystemUserLoginDO loginRecord) {
        if (loginRecord.getStatus() == null) loginRecord.setStatus(1);
        systemUserLoginMapper.insert(loginRecord);
        return loginRecord.getId();
    }

    @Override
    public SystemUserLoginDO getLoginRecordById(Long id) {
        return systemUserLoginMapper.selectById(id);
    }

    @Override
    public SystemUserLoginDO getLoginRecordByToken(String token) {
        return systemUserLoginMapper.selectByToken(token);
    }

    @Override
    public List<SystemUserLoginDO> getLoginRecordsByUserId(Long userId) {
        return systemUserLoginMapper.selectByUserId(userId);
    }

    @Override
    public List<SystemUserLoginDO> getActiveLoginRecordsByUserId(Long userId) {
        return systemUserLoginMapper.selectActiveByUserId(userId);
    }

    @Override
    public boolean invalidateLoginRecord(Long id) {
        return systemUserLoginMapper.updateStatus(id, 0) > 0;
    }

    @Override
    public int deleteExpiredRecords(LocalDateTime expireTime) {
        return systemUserLoginMapper.deleteExpired(expireTime);
    }

    @Override
    public boolean deleteLoginRecordsByUserId(Long userId) {
        return systemUserLoginMapper.deleteByUserId(userId) > 0;
    }

    @Override
    public boolean isTokenValid(String token) {
        SystemUserLoginDO record = systemUserLoginMapper.selectByToken(token);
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
        SystemUserLoginDO record = systemUserLoginMapper.selectByToken(token);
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