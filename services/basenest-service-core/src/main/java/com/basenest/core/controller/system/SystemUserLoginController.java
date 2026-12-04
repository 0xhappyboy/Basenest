package com.basenest.core.controller.system;

import com.basenest.core.annotations.SystemOperationLog;
import com.basenest.core.dao.dos.system.SystemUserLoginDO;
import com.basenest.core.service.ISystemUserLoginService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * @ClassName SystemUserLoginController
 * @Description System user login controller
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
@RestController
@RequestMapping("/system/user-login")
@CrossOrigin(origins = "*")
public class SystemUserLoginController {

    @Autowired
    private ISystemUserLoginService systemUserLoginService;

    @SystemOperationLog(module = "login", operation = "create")
    @PostMapping
    public ResponseEntity<Long> create(@RequestBody SystemUserLoginDO loginRecord) {
        return ResponseEntity.ok(systemUserLoginService.addLoginRecord(loginRecord));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SystemUserLoginDO> getById(@PathVariable Long id) {
        SystemUserLoginDO record = systemUserLoginService.getLoginRecordById(id);
        return record != null ? ResponseEntity.ok(record) : ResponseEntity.notFound().build();
    }

    @GetMapping("/token/{token}")
    public ResponseEntity<SystemUserLoginDO> getByToken(@PathVariable String token) {
        SystemUserLoginDO record = systemUserLoginService.getLoginRecordByToken(token);
        return record != null ? ResponseEntity.ok(record) : ResponseEntity.notFound().build();
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<SystemUserLoginDO>> getByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(systemUserLoginService.getLoginRecordsByUserId(userId));
    }

    @GetMapping("/user/{userId}/active")
    public ResponseEntity<List<SystemUserLoginDO>> getActiveByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(systemUserLoginService.getActiveLoginRecordsByUserId(userId));
    }

    @SystemOperationLog(module = "login", operation = "invalidate")
    @PutMapping("/{id}/invalidate")
    public ResponseEntity<Boolean> invalidate(@PathVariable Long id) {
        return ResponseEntity.ok(systemUserLoginService.invalidateLoginRecord(id));
    }

    @SystemOperationLog(module = "login", operation = "delete-expired")
    @DeleteMapping("/expired")
    public ResponseEntity<Integer> deleteExpired() {
        return ResponseEntity.ok(systemUserLoginService.deleteExpiredRecords(LocalDateTime.now()));
    }

    @SystemOperationLog(module = "login", operation = "delete-by-user")
    @DeleteMapping("/user/{userId}")
    public ResponseEntity<Boolean> deleteByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(systemUserLoginService.deleteLoginRecordsByUserId(userId));
    }

    @GetMapping("/validate/{token}")
    public ResponseEntity<Map<String, Object>> validateToken(@PathVariable String token) {
        boolean valid = systemUserLoginService.isTokenValid(token);
        boolean expired = systemUserLoginService.isTokenExpired(token);
        Map<String, Object> result = new HashMap<>();
        result.put("valid", valid);
        result.put("expired", expired);
        return ResponseEntity.ok(result);
    }
}