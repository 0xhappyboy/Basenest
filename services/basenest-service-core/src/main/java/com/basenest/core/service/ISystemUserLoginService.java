package com.basenest.core.service;

import com.basenest.core.dao.dos.system.SystemUserLoginDO;

import java.time.LocalDateTime;
import java.util.List;

/**
 * @ClassName ISystemUserLoginService
 * @Description System user login service
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
public interface ISystemUserLoginService {
    Long addLoginRecord(SystemUserLoginDO loginRecord);

    SystemUserLoginDO getLoginRecordById(Long id);

    SystemUserLoginDO getLoginRecordByToken(String token);

    List<SystemUserLoginDO> getLoginRecordsByUserId(Long userId);

    List<SystemUserLoginDO> getActiveLoginRecordsByUserId(Long userId);

    boolean invalidateLoginRecord(Long id);

    int deleteExpiredRecords(LocalDateTime expireTime);

    boolean deleteLoginRecordsByUserId(Long userId);

    boolean isTokenValid(String token);

    boolean isTokenExpired(String token);
}