package com.basenest.core.service;

import com.basenest.core.dao.dos.user.UserLoginDO;

import java.time.LocalDateTime;
import java.util.List;

/**
 * @ClassName IUserLoginService
 * @Description User login service
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
public interface IUserLoginService {
    Long addLoginRecord(UserLoginDO loginRecord);

    UserLoginDO getLoginRecordById(Long id);

    UserLoginDO getLoginRecordByToken(String token);

    List<UserLoginDO> getLoginRecordsByUserId(Long userId);

    List<UserLoginDO> getActiveLoginRecordsByUserId(Long userId);

    boolean invalidateLoginRecord(Long id);

    int deleteExpiredRecords(LocalDateTime expireTime);

    boolean deleteLoginRecordsByUserId(Long userId);

    boolean isTokenValid(String token);

    boolean isTokenExpired(String token);
}