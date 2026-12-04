package com.basenest.core.service;

import com.basenest.core.dao.dos.user.UserModelCallRecordDO;

import java.util.List;

public interface IUserModelCallRecordService {
    Long addRecord(UserModelCallRecordDO userModelCallRecordDO);

    UserModelCallRecordDO getRecordById(Long id);

    List<UserModelCallRecordDO> getAllRecords();

    List<UserModelCallRecordDO> getRecordsByUserId(Long userId);

    List<UserModelCallRecordDO> getRecordsByApplicationId(Long applicationId);

    List<UserModelCallRecordDO> getRecordsByModelId(Long modelId);

    boolean updateRecord(UserModelCallRecordDO userModelCallRecordDO);

    boolean deleteRecord(Long id);
}