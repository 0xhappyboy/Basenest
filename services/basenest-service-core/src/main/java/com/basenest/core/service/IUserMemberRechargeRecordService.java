package com.basenest.core.service;

import com.basenest.core.bo.user.UserMemberRechargeRecordBO;
import com.basenest.core.dao.dos.user.UserMemberRechargeRecordDO;

import java.util.List;

public interface IUserMemberRechargeRecordService {
    Long addRecord(UserMemberRechargeRecordDO userMemberRechargeRecordDO);

    UserMemberRechargeRecordBO getRecordById(Long id);

    List<UserMemberRechargeRecordBO> getAllRecords();

    List<UserMemberRechargeRecordBO> getRecordsByUserId(Long userId);

    List<UserMemberRechargeRecordBO> getRecordsByTenantId(Long tenantId);

    boolean updateRecord(UserMemberRechargeRecordDO userMemberRechargeRecordDO);

    boolean deleteRecord(Long id);
}