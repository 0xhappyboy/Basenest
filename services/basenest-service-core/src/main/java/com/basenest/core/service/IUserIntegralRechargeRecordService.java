package com.basenest.core.service;

import com.basenest.core.dao.dos.user.UserIntegralRechargeRecordDO;

import java.util.List;

public interface IUserIntegralRechargeRecordService {
    Long addRecord(UserIntegralRechargeRecordDO userIntegralRechargeRecordDO);

    UserIntegralRechargeRecordDO getRecordById(Long id);

    List<UserIntegralRechargeRecordDO> getAllRecords();

    List<UserIntegralRechargeRecordDO> getRecordsByUserId(Long userId);

    List<UserIntegralRechargeRecordDO> getRecordsByTenantId(Long tenantId);

    boolean updateRecord(UserIntegralRechargeRecordDO userIntegralRechargeRecordDO);

    boolean deleteRecord(Long id);
}