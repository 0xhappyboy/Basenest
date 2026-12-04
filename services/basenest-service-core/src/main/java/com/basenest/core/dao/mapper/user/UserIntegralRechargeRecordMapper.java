package com.basenest.core.dao.mapper.user;

import com.basenest.core.dao.dos.user.UserIntegralRechargeRecordDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * @ClassName UserIntegralRechargeRecordMapper
 * @Description User integral recharge record mapper
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@Mapper
public interface UserIntegralRechargeRecordMapper {
    int insert(@Param("userIntegralRechargeRecordDO") UserIntegralRechargeRecordDO userIntegralRechargeRecordDO);

    UserIntegralRechargeRecordDO selectById(@Param("id") Long id);

    List<UserIntegralRechargeRecordDO> selectAll();

    List<UserIntegralRechargeRecordDO> selectByUserId(@Param("userId") Long userId);

    List<UserIntegralRechargeRecordDO> selectByTenantId(@Param("tenantId") Long tenantId);

    int update(@Param("userIntegralRechargeRecordDO") UserIntegralRechargeRecordDO userIntegralRechargeRecordDO);

    int delete(@Param("id") Long id);
}