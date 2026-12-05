package com.basenest.core.service.impl;

import com.basenest.core.dao.mapper.system.SystemDashboardMapper;
import com.basenest.core.service.ISystemDashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;

/**
 * @ClassName SystemDashboardServiceImpl
 * @Description Dashboard data service impl
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@Service
@Transactional(readOnly = true)
public class SystemDashboardServiceImpl implements ISystemDashboardService {

    @Autowired
    private SystemDashboardMapper systemDashboardMapper;

    @Override
    public Map<String, Object> getMonitorData() {
        Map<String, Object> result = new HashMap<>();
        result.put("totalUsers", systemDashboardMapper.countTotalUsers());
        result.put("activeUsers", systemDashboardMapper.countActiveUsers());
        result.put("todayNewUsers", systemDashboardMapper.countTodayNewUsers());
        result.put("totalApps", systemDashboardMapper.countTotalApps());
        result.put("totalModels", systemDashboardMapper.countTotalModels());
        result.put("totalVendors", systemDashboardMapper.countTotalVendors());
        result.put("todayCalls", systemDashboardMapper.countTodayCalls());
        result.put("todayTokens", systemDashboardMapper.sumTodayTokens());
        result.put("onlineUsers", systemDashboardMapper.countOnlineUsers());
        result.put("activeMembers", systemDashboardMapper.countActiveMembers());
        result.put("totalIntegral", systemDashboardMapper.sumTotalIntegral());
        result.put("realtimeCalls", systemDashboardMapper.selectRealtimeCalls());
        result.put("modalityDistribution", systemDashboardMapper.selectModalityDistribution());
        result.put("topApps", systemDashboardMapper.selectTopAppsByCalls(10));
        result.put("recentCalls", systemDashboardMapper.selectRecentCalls(20));
        return result;
    }

    @Override
    public Map<String, Object> getReportData(String startDate, String endDate) {
        Map<String, Object> result = new HashMap<>();
        result.put("dailyTrend", systemDashboardMapper.selectDailyCallTrend(startDate, endDate));
        result.put("modalityTrend", systemDashboardMapper.selectModalityTrend(startDate, endDate));
        result.put("userGrowth", systemDashboardMapper.selectUserGrowthTrend(startDate, endDate));
        result.put("rechargeTrend", systemDashboardMapper.selectRechargeTrend(startDate, endDate));
        result.put("summary", systemDashboardMapper.selectReportSummary(startDate, endDate));
        return result;
    }

    @Override
    public Map<String, Object> getRevenueData(String startDate, String endDate) {
        Map<String, Object> result = new HashMap<>();
        result.put("totalRevenue", systemDashboardMapper.sumTotalRevenue(startDate, endDate));
        result.put("memberRevenue", systemDashboardMapper.sumMemberRevenue(startDate, endDate));
        result.put("integralRevenue", systemDashboardMapper.sumIntegralRevenue(startDate, endDate));
        result.put("dailyRevenue", systemDashboardMapper.selectDailyRevenue(startDate, endDate));
        result.put("currencyDistribution", systemDashboardMapper.selectRevenueByCurrency(startDate, endDate));
        result.put("memberTypeDistribution", systemDashboardMapper.selectRevenueByMemberType(startDate, endDate));
        result.put("topPayingUsers", systemDashboardMapper.selectTopPayingUsers(startDate, endDate, 10));
        return result;
    }

    @Override
    public Map<String, Object> getCostData(String startDate, String endDate) {
        Map<String, Object> result = new HashMap<>();
        result.put("totalCost", systemDashboardMapper.sumTotalCost(startDate, endDate));
        result.put("dailyCost", systemDashboardMapper.selectDailyCost(startDate, endDate));
        result.put("vendorCost", systemDashboardMapper.selectCostByVendor(startDate, endDate));
        result.put("modalityCost", systemDashboardMapper.selectCostByModality(startDate, endDate));
        result.put("modelCost", systemDashboardMapper.selectCostByModel(startDate, endDate));
        result.put("costTrend", systemDashboardMapper.selectCostTrend(startDate, endDate));
        return result;
    }

    @Override
    public Map<String, Object> getModelEfficiencyData(String startDate, String endDate) {
        Map<String, Object> result = new HashMap<>();
        result.put("modelStats", systemDashboardMapper.selectModelEfficiency(startDate, endDate));
        result.put("modalityStats", systemDashboardMapper.selectModalityEfficiency(startDate, endDate));
        result.put("vendorStats", systemDashboardMapper.selectVendorEfficiency(startDate, endDate));
        result.put("successRateTrend", systemDashboardMapper.selectSuccessRateTrend(startDate, endDate));
        result.put("topModels", systemDashboardMapper.selectTopModels(startDate, endDate, 10));
        return result;
    }

    @Override
    public Map<String, Object> getUserValueData(String startDate, String endDate) {
        Map<String, Object> result = new HashMap<>();
        result.put("totalUsers", systemDashboardMapper.countTotalUsers());
        result.put("activeUsers", systemDashboardMapper.countActiveUsers());
        result.put("memberUsers", systemDashboardMapper.countMemberUsers());
        result.put("payingUsers", systemDashboardMapper.countPayingUsers(startDate, endDate));
        result.put("userValueDistribution", systemDashboardMapper.selectUserValueDistribution(startDate, endDate));
        result.put("topUsers", systemDashboardMapper.selectTopUsers(startDate, endDate, 10));
        result.put("userActivity", systemDashboardMapper.selectUserActivity(startDate, endDate));
        result.put("retention", systemDashboardMapper.selectRetentionStats());
        return result;
    }
}