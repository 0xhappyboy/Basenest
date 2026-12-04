package com.basenest.core.dao.mapper.user;

import com.basenest.core.dao.dos.user.UserLlmIntegralDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * @ClassName UserLlmIntegralMapper
 * @Description User LLM integral mapper
 * @Author happyboy
 * @Date 2025/12/9 11:45
 * @Version 1.0
 */
@Mapper
public interface UserLlmIntegralMapper {
    int insert(@Param("userLlmIntegralDO") UserLlmIntegralDO integral);

    List<UserLlmIntegralDO> selectAll();

    UserLlmIntegralDO selectById(@Param("id") Long id);

    UserLlmIntegralDO selectByUserId(@Param("userId") Long userId);

    int update(@Param("userLlmIntegralDO") UserLlmIntegralDO integral);

    int delete(@Param("id") Long id);
}