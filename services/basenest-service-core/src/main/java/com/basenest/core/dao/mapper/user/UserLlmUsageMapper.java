package com.basenest.core.dao.mapper.user;

import com.basenest.core.dao.dos.user.UserLlmUsageDO;
import com.basenest.core.pojo.bo.DailyStatBO;
import com.basenest.core.pojo.bo.HourlyStatBO;
import com.basenest.core.pojo.bo.ModelStatBO;
import com.basenest.core.pojo.bo.ProviderStatBO;
import com.basenest.core.pojo.bo.UserLlmUsageDetailBO;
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

    List<UserLlmUsageDetailBO> selectUsageDetailList(@Param("keyword") String keyword,
                                                     @Param("kind") String kind,
                                                     @Param("success") Integer success,
                                                     @Param("offset") int offset,
                                                     @Param("limit") int limit);

    Long selectUsageDetailCount(@Param("keyword") String keyword,
                                @Param("kind") String kind,
                                @Param("success") Integer success);

    Long selectTotalUsers();

    Long selectTotalCalls();

    Long selectTotalTokens();

    Long selectTotalDurationMs();

    Long selectSuccessCalls();

    Long selectFailCalls();

    Long selectKindCalls(@Param("kind") String kind);

    Long selectKindTokens(@Param("kind") String kind);

    List<ProviderStatBO> selectProviderStats();

    List<ModelStatBO> selectModelStats();

    List<DailyStatBO> selectDailyStats();

    List<HourlyStatBO> selectHourlyStats();
}