package com.basenest.core.dao.mapper.system;

import com.basenest.core.dao.dos.system.SystemUserLoginDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;

/**
 * @ClassName SystemUserLoginMapper
 * @Description System user login mapper
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
@Mapper
public interface SystemUserLoginMapper {
    int insert(@Param("systemUserLoginDO") SystemUserLoginDO systemUserLoginDO);

    SystemUserLoginDO selectById(@Param("id") Long id);

    SystemUserLoginDO selectByToken(@Param("token") String token);

    List<SystemUserLoginDO> selectByUserId(@Param("userId") Long userId);

    List<SystemUserLoginDO> selectActiveByUserId(@Param("userId") Long userId);

    int updateStatus(@Param("id") Long id, @Param("status") Integer status);

    int deleteExpired(@Param("expireTime") LocalDateTime expireTime);

    int deleteByUserId(@Param("userId") Long userId);
}