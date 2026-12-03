package com.basenest.core.dao.mapper.user;

import com.basenest.core.dao.dos.user.UserLoginDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;

/**
 * @ClassName UserLoginMapper
 * @Description User login mapper
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
@Mapper
public interface UserLoginMapper {
    int insert(@Param("userLoginDO") UserLoginDO userLoginDO);

    UserLoginDO selectById(@Param("id") Long id);

    UserLoginDO selectByToken(@Param("token") String token);

    List<UserLoginDO> selectByUserId(@Param("userId") Long userId);

    List<UserLoginDO> selectActiveByUserId(@Param("userId") Long userId);

    int updateStatus(@Param("id") Long id, @Param("status") Integer status);

    int deleteExpired(@Param("expireTime") LocalDateTime expireTime);

    int deleteByUserId(@Param("userId") Long userId);
}