package com.basenest.core.dao.mapper.system;

import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Map;

/**
 * @ClassName SystemDashboardMapper
 * @Description Dashboard data mapper
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
public interface SystemDashboardMapper {

    // ----- monitor -----

    Long countTotalUsers();

    Long countActiveUsers();

    Long countTodayNewUsers();

    Long countTotalApps();

    Long countTotalModels();

    Long countTotalVendors();

    Long countTodayCalls();

    Long sumTodayTokens();

    Long countOnlineUsers();

    Long countActiveMembers();

    Long sumTotalIntegral();

    List<Map<String, Object>> selectRealtimeCalls();

    List<Map<String, Object>> selectModalityDistribution();

    List<Map<String, Object>> selectTopAppsByCalls(@Param("limit") int limit);

    List<Map<String, Object>> selectRecentCalls(@Param("limit") int limit);

    // ----- report -----

    List<Map<String, Object>> selectDailyCallTrend(@Param("startDate") String startDate, @Param("endDate") String endDate);

    List<Map<String, Object>> selectModalityTrend(@Param("startDate") String startDate, @Param("endDate") String endDate);

    List<Map<String, Object>> selectUserGrowthTrend(@Param("startDate") String startDate, @Param("endDate") String endDate);

    List<Map<String, Object>> selectRechargeTrend(@Param("startDate") String startDate, @Param("endDate") String endDate);

    Map<String, Object> selectReportSummary(@Param("startDate") String startDate, @Param("endDate") String endDate);

    // ----- revenue -----

    Double sumTotalRevenue(@Param("startDate") String startDate, @Param("endDate") String endDate);

    Double sumMemberRevenue(@Param("startDate") String startDate, @Param("endDate") String endDate);

    Double sumIntegralRevenue(@Param("startDate") String startDate, @Param("endDate") String endDate);

    List<Map<String, Object>> selectDailyRevenue(@Param("startDate") String startDate, @Param("endDate") String endDate);

    List<Map<String, Object>> selectRevenueByCurrency(@Param("startDate") String startDate, @Param("endDate") String endDate);

    List<Map<String, Object>> selectRevenueByMemberType(@Param("startDate") String startDate, @Param("endDate") String endDate);

    List<Map<String, Object>> selectTopPayingUsers(@Param("startDate") String startDate, @Param("endDate") String endDate, @Param("limit") int limit);

    // ----- cost -----

    Double sumTotalCost(@Param("startDate") String startDate, @Param("endDate") String endDate);

    List<Map<String, Object>> selectDailyCost(@Param("startDate") String startDate, @Param("endDate") String endDate);

    List<Map<String, Object>> selectCostByVendor(@Param("startDate") String startDate, @Param("endDate") String endDate);

    List<Map<String, Object>> selectCostByModality(@Param("startDate") String startDate, @Param("endDate") String endDate);

    List<Map<String, Object>> selectCostByModel(@Param("startDate") String startDate, @Param("endDate") String endDate);

    List<Map<String, Object>> selectCostTrend(@Param("startDate") String startDate, @Param("endDate") String endDate);

    // ----- model efficiency -----

    List<Map<String, Object>> selectModelEfficiency(@Param("startDate") String startDate, @Param("endDate") String endDate);

    List<Map<String, Object>> selectModalityEfficiency(@Param("startDate") String startDate, @Param("endDate") String endDate);

    List<Map<String, Object>> selectVendorEfficiency(@Param("startDate") String startDate, @Param("endDate") String endDate);

    List<Map<String, Object>> selectSuccessRateTrend(@Param("startDate") String startDate, @Param("endDate") String endDate);

    List<Map<String, Object>> selectTopModels(@Param("startDate") String startDate, @Param("endDate") String endDate, @Param("limit") int limit);

    // ----- user value -----

    Long countMemberUsers();

    Long countPayingUsers(@Param("startDate") String startDate, @Param("endDate") String endDate);

    List<Map<String, Object>> selectUserValueDistribution(@Param("startDate") String startDate, @Param("endDate") String endDate);

    List<Map<String, Object>> selectTopUsers(@Param("startDate") String startDate, @Param("endDate") String endDate, @Param("limit") int limit);

    List<Map<String, Object>> selectUserActivity(@Param("startDate") String startDate, @Param("endDate") String endDate);

    Map<String, Object> selectRetentionStats();
}