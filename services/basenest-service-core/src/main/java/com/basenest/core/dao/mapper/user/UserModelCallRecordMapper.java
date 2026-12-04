package com.basenest.core.dao.mapper.user;

import com.basenest.core.dao.dos.user.UserModelCallRecordDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * @ClassName UserModelCallRecordMapper
 * @Description User model call record mapper
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@Mapper
public interface UserModelCallRecordMapper {
    int insert(@Param("userModelCallRecordDO") UserModelCallRecordDO userModelCallRecordDO);

    UserModelCallRecordDO selectById(@Param("id") Long id);

    List<UserModelCallRecordDO> selectAll();

    List<UserModelCallRecordDO> selectByUserId(@Param("userId") Long userId);

    List<UserModelCallRecordDO> selectByApplicationId(@Param("applicationId") Long applicationId);

    List<UserModelCallRecordDO> selectByModelId(@Param("modelId") Long modelId);

    int update(@Param("userModelCallRecordDO") UserModelCallRecordDO userModelCallRecordDO);

    int delete(@Param("id") Long id);
}