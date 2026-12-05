package com.basenest.core.service;

import java.util.Map;

/**
 * @ClassName ISystemDashboardService
 * @Description Dashboard data service interface
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
public interface ISystemDashboardService {

    Map<String, Object> getMonitorData();

    Map<String, Object> getReportData(String startDate, String endDate);

    Map<String, Object> getRevenueData(String startDate, String endDate);

    Map<String, Object> getCostData(String startDate, String endDate);

    Map<String, Object> getModelEfficiencyData(String startDate, String endDate);

    Map<String, Object> getUserValueData(String startDate, String endDate);
}