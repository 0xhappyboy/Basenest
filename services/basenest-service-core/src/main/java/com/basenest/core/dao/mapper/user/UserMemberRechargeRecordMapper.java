package com.basenest.core.dao.mapper.user;

import com.basenest.core.dao.dos.user.UserMemberRechargeRecordDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * @ClassName UserMemberRechargeRecordMapper
 * @Description User member recharge record mapper
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@Mapper
public interface UserMemberRechargeRecordMapper {
    int insert(@Param("userMemberRechargeRecordDO") UserMemberRechargeRecordDO userMemberRechargeRecordDO);

    UserMemberRechargeRecordDO selectById(@Param("id") Long id);

    List<UserMemberRechargeRecordDO> selectAll();

    List<UserMemberRechargeRecordDO> selectByUserId(@Param("userId") Long userId);

    List<UserMemberRechargeRecordDO> selectByTenantId(@Param("tenantId") Long tenantId);

    int update(@Param("userMemberRechargeRecordDO") UserMemberRechargeRecordDO userMemberRechargeRecordDO);

    int delete(@Param("id") Long id);
}