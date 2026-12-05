package com.basenest.core.controller.system;

import com.basenest.core.service.ISystemDashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * @ClassName SystemDashboardController
 * @Description Dashboard data controller
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@RestController
@RequestMapping("/system/dashboard")
@CrossOrigin(origins = "*")
public class SystemDashboardController {

    @Autowired
    private ISystemDashboardService systemDashboardService;

    @GetMapping("/monitor")
    public ResponseEntity<Map<String, Object>> getMonitorData() {
        return ResponseEntity.ok(systemDashboardService.getMonitorData());
    }

    @GetMapping("/report")
    public ResponseEntity<Map<String, Object>> getReportData(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        return ResponseEntity.ok(systemDashboardService.getReportData(startDate, endDate));
    }

    @GetMapping("/revenue")
    public ResponseEntity<Map<String, Object>> getRevenueData(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        return ResponseEntity.ok(systemDashboardService.getRevenueData(startDate, endDate));
    }

    @GetMapping("/cost")
    public ResponseEntity<Map<String, Object>> getCostData(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        return ResponseEntity.ok(systemDashboardService.getCostData(startDate, endDate));
    }

    @GetMapping("/model")
    public ResponseEntity<Map<String, Object>> getModelEfficiencyData(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        return ResponseEntity.ok(systemDashboardService.getModelEfficiencyData(startDate, endDate));
    }

    @GetMapping("/user")
    public ResponseEntity<Map<String, Object>> getUserValueData(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        return ResponseEntity.ok(systemDashboardService.getUserValueData(startDate, endDate));
    }
}