package com.basenest.core.controller.user;

import com.basenest.core.dao.dos.user.UserLlmUsageDO;
import com.basenest.core.pojo.bo.UserLlmUsageDetailBO;
import com.basenest.core.pojo.bo.UserLlmUsageStatsBO;
import com.basenest.core.service.IUserLlmUsageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * @ClassName UserLlmUsageController
 * @Description User LLM usage controller
 * @Author happyboy
 * @Date 2026/11/11
 * @Version 1.0
 */
@RestController
@RequestMapping("/user/llmusage")
@CrossOrigin(origins = "*")
public class UserLlmUsageController {
    @Autowired
    private IUserLlmUsageService userLlmUsageService;

    @PostMapping
    public ResponseEntity<Long> create(@RequestBody UserLlmUsageDO usage) {
        return ResponseEntity.ok(userLlmUsageService.addUsage(usage));
    }

    @GetMapping
    public ResponseEntity<List<UserLlmUsageDO>> getAll() {
        return ResponseEntity.ok(userLlmUsageService.getAllUsages());
    }

    @GetMapping("/detail")
    public ResponseEntity<Map<String, Object>> getUsageDetailList(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String kind,
            @RequestParam(required = false) Integer success,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "50") int pageSize) {
        List<UserLlmUsageDetailBO> list = userLlmUsageService.getUsageDetailList(keyword, kind, success, page, pageSize);
        Long total = userLlmUsageService.getUsageDetailCount(keyword, kind, success);
        Map<String, Object> result = new HashMap<>();
        result.put("list", list);
        result.put("total", total);
        result.put("page", page);
        result.put("pageSize", pageSize);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/stats")
    public ResponseEntity<UserLlmUsageStatsBO> getUsageStats() {
        return ResponseEntity.ok(userLlmUsageService.getUsageStats());
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserLlmUsageDO> getById(@PathVariable Long id) {
        UserLlmUsageDO usage = userLlmUsageService.getUsageById(id);
        return usage != null ? ResponseEntity.ok(usage) : ResponseEntity.notFound().build();
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<UserLlmUsageDO>> getByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(userLlmUsageService.getUsagesByUserId(userId));
    }

    @GetMapping("/tenant/{tenantId}")
    public ResponseEntity<List<UserLlmUsageDO>> getByTenantId(@PathVariable Long tenantId) {
        return ResponseEntity.ok(userLlmUsageService.getUsagesByTenantId(tenantId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Boolean> delete(@PathVariable Long id) {
        return ResponseEntity.ok(userLlmUsageService.deleteUsage(id));
    }
}