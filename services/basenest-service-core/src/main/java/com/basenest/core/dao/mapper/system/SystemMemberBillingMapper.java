package com.basenest.core.dao.mapper.system;

import com.basenest.core.dao.dos.system.SystemMemberBillingDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * @ClassName SystemMemberBillingMapper
 * @Description System member billing mapper
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@Mapper
public interface SystemMemberBillingMapper {
    int insert(@Param("systemMemberBillingDO") SystemMemberBillingDO systemMemberBillingDO);

    SystemMemberBillingDO selectById(@Param("id") Long id);

    List<SystemMemberBillingDO> selectAll();

    List<SystemMemberBillingDO> selectByStatus(@Param("status") Integer status);

    List<SystemMemberBillingDO> selectByMemberTypeId(@Param("memberTypeId") Long memberTypeId);

    int update(@Param("systemMemberBillingDO") SystemMemberBillingDO systemMemberBillingDO);

    int delete(@Param("id") Long id);
}