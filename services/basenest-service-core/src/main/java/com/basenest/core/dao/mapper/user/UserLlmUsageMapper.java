package com.basenest.core.dao.mapper.user;

import com.basenest.core.dao.dos.user.UserLlmUsageDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * @ClassName UserLlmUsageMapper
 * @Description User LLM usage mapper
 * @Author happyboy
 * @Date 2025/12/9 11:45
 * @Version 1.0
 */
@Mapper
public interface UserLlmUsageMapper {
    int insert(@Param("userLlmUsageDO") UserLlmUsageDO usage);

    List<UserLlmUsageDO> selectAll();

    UserLlmUsageDO selectById(@Param("id") Long id);

    List<UserLlmUsageDO> selectByUserId(@Param("userId") Long userId);

    List<UserLlmUsageDO> selectByTenantId(@Param("tenantId") Long tenantId);

    int delete(@Param("id") Long id);
}