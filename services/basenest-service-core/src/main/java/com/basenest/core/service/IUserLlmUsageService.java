package com.basenest.core.service;

import com.basenest.core.dao.dos.user.UserLlmUsageDO;
import com.basenest.core.pojo.bo.UserLlmUsageDetailBO;
import com.basenest.core.pojo.bo.UserLlmUsageStatsBO;

import java.util.List;

public interface IUserLlmUsageService {
    Long addUsage(UserLlmUsageDO usage);

    UserLlmUsageDO getUsageById(Long id);

    List<UserLlmUsageDO> getAllUsages();

    List<UserLlmUsageDO> getUsagesByUserId(Long userId);

    List<UserLlmUsageDO> getUsagesByTenantId(Long tenantId);

    boolean deleteUsage(Long id);

    List<UserLlmUsageDetailBO> getUsageDetailList(String keyword, String kind, Integer success, int page, int pageSize);

    Long getUsageDetailCount(String keyword, String kind, Integer success);

    UserLlmUsageStatsBO getUsageStats();
}