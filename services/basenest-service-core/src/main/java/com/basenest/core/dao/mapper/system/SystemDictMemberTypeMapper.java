package com.basenest.core.dao.mapper.system;

import com.basenest.core.dao.dos.system.SystemDictMemberTypeDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * @ClassName SystemDictMemberTypeMapper
 * @Description System dictionary member type mapper
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@Mapper
public interface SystemDictMemberTypeMapper {
    int insert(@Param("systemDictMemberTypeDO") SystemDictMemberTypeDO systemDictMemberTypeDO);

    SystemDictMemberTypeDO selectById(@Param("id") Long id);

    SystemDictMemberTypeDO selectByCode(@Param("code") String code);

    List<SystemDictMemberTypeDO> selectAll();

    List<SystemDictMemberTypeDO> selectByStatus(@Param("status") Integer status);

    int update(@Param("systemDictMemberTypeDO") SystemDictMemberTypeDO systemDictMemberTypeDO);

    int delete(@Param("id") Long id);
}