package com.basenest.core.controller.system;

import com.basenest.core.dao.dos.system.SystemOperationLogDO;
import com.basenest.core.service.ISystemOperationLogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * @ClassName SystemOperationLogController
 * @Description System operation log controller
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@RestController
@RequestMapping("/system/operation-log")
@CrossOrigin(origins = "*")
public class SystemOperationLogController {

    @Autowired
    private ISystemOperationLogService systemOperationLogService;

    @PostMapping("/add")
    public ResponseEntity<Long> add(@RequestBody SystemOperationLogDO log) {
        return ResponseEntity.ok(systemOperationLogService.addLog(log));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SystemOperationLogDO> getById(@PathVariable Long id) {
        SystemOperationLogDO log = systemOperationLogService.getLogById(id);
        return log != null ? ResponseEntity.ok(log) : ResponseEntity.notFound().build();
    }

    @GetMapping("/list")
    public ResponseEntity<List<SystemOperationLogDO>> getAll() {
        return ResponseEntity.ok(systemOperationLogService.getAllLogs());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<SystemOperationLogDO>> getByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(systemOperationLogService.getLogsByUserId(userId));
    }

    @GetMapping("/module/{module}")
    public ResponseEntity<List<SystemOperationLogDO>> getByModule(@PathVariable String module) {
        return ResponseEntity.ok(systemOperationLogService.getLogsByModule(module));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Boolean> delete(@PathVariable Long id) {
        return ResponseEntity.ok(systemOperationLogService.deleteLog(id));
    }
}