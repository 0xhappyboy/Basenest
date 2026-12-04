package com.basenest.core.service.impl;

import com.basenest.core.dao.dos.user.UserLlmUsageDO;
import com.basenest.core.dao.mapper.user.UserLlmUsageMapper;
import com.basenest.core.pojo.bo.UserLlmUsageDetailBO;
import com.basenest.core.pojo.bo.UserLlmUsageStatsBO;
import com.basenest.core.service.IUserLlmUsageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * @ClassName UserLlmUsageServiceImpl
 * @Description User LLM usage service impl
 * @Author happyboy
 * @Date 2026/11/11
 * @Version 1.0
 */
@Service
@Transactional
public class UserLlmUsageServiceImpl implements IUserLlmUsageService {

    @Autowired
    private UserLlmUsageMapper userLlmUsageMapper;

    @Override
    public Long addUsage(UserLlmUsageDO usage) {
        userLlmUsageMapper.insert(usage);
        return usage.getId();
    }

    @Override
    public UserLlmUsageDO getUsageById(Long id) {
        return userLlmUsageMapper.selectById(id);
    }

    @Override
    public List<UserLlmUsageDO> getAllUsages() {
        return userLlmUsageMapper.selectAll();
    }

    @Override
    public List<UserLlmUsageDO> getUsagesByUserId(Long userId) {
        return userLlmUsageMapper.selectByUserId(userId);
    }

    @Override
    public List<UserLlmUsageDO> getUsagesByTenantId(Long tenantId) {
        return userLlmUsageMapper.selectByTenantId(tenantId);
    }

    @Override
    public boolean deleteUsage(Long id) {
        return userLlmUsageMapper.delete(id) > 0;
    }

    @Override
    public List<UserLlmUsageDetailBO> getUsageDetailList(String keyword, String kind, Integer success, int page, int pageSize) {
        int offset = (page - 1) * pageSize;
        return userLlmUsageMapper.selectUsageDetailList(keyword, kind, success, offset, pageSize);
    }

    @Override
    public Long getUsageDetailCount(String keyword, String kind, Integer success) {
        return userLlmUsageMapper.selectUsageDetailCount(keyword, kind, success);
    }

    @Override
    public UserLlmUsageStatsBO getUsageStats() {
        UserLlmUsageStatsBO stats = new UserLlmUsageStatsBO();

        stats.setTotalUsers(userLlmUsageMapper.selectTotalUsers());
        stats.setTotalCalls(userLlmUsageMapper.selectTotalCalls());
        stats.setTotalTokens(userLlmUsageMapper.selectTotalTokens());
        stats.setTotalDurationMs(userLlmUsageMapper.selectTotalDurationMs());
        stats.setSuccessCalls(userLlmUsageMapper.selectSuccessCalls());
        stats.setFailCalls(userLlmUsageMapper.selectFailCalls());

        Long totalCalls = stats.getTotalCalls();
        if (totalCalls != null && totalCalls > 0) {
            stats.setSuccessRate((double) stats.getSuccessCalls() / totalCalls * 100);
            stats.setAvgDurationMs((double) stats.getTotalDurationMs() / totalCalls);
            stats.setAvgTokensPerCall((double) stats.getTotalTokens() / totalCalls);
        } else {
            stats.setSuccessRate(0.0);
            stats.setAvgDurationMs(0.0);
            stats.setAvgTokensPerCall(0.0);
        }

        stats.setChatCalls(userLlmUsageMapper.selectKindCalls("chat"));
        stats.setChatTokens(userLlmUsageMapper.selectKindTokens("chat"));
        stats.setImageCalls(userLlmUsageMapper.selectKindCalls("image"));
        stats.setImageTokens(userLlmUsageMapper.selectKindTokens("image"));
        stats.setAudioCalls(userLlmUsageMapper.selectKindCalls("audio"));
        stats.setAudioTokens(userLlmUsageMapper.selectKindTokens("audio"));
        stats.setVideoCalls(userLlmUsageMapper.selectKindCalls("video"));
        stats.setVideoTokens(userLlmUsageMapper.selectKindTokens("video"));

        stats.setProviderStats(userLlmUsageMapper.selectProviderStats());
        stats.setModelStats(userLlmUsageMapper.selectModelStats());
        stats.setDailyStats(userLlmUsageMapper.selectDailyStats());
        stats.setHourlyStats(userLlmUsageMapper.selectHourlyStats());

        return stats;
    }
}