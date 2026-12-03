package com.basenest.core.controller.user;

import com.basenest.core.dao.dos.user.UserLoginDO;
import com.basenest.core.service.IUserLoginService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * @ClassName UserLoginController
 * @Description User login controller
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
@RestController
@RequestMapping("/user/user-login")
@CrossOrigin(origins = "*")
public class UserLoginController {

    @Autowired
    private IUserLoginService userLoginService;

    @PostMapping
    public ResponseEntity<Long> create(@RequestBody UserLoginDO loginRecord) {
        return ResponseEntity.ok(userLoginService.addLoginRecord(loginRecord));
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserLoginDO> getById(@PathVariable Long id) {
        UserLoginDO record = userLoginService.getLoginRecordById(id);
        return record != null ? ResponseEntity.ok(record) : ResponseEntity.notFound().build();
    }

    @GetMapping("/token/{token}")
    public ResponseEntity<UserLoginDO> getByToken(@PathVariable String token) {
        UserLoginDO record = userLoginService.getLoginRecordByToken(token);
        return record != null ? ResponseEntity.ok(record) : ResponseEntity.notFound().build();
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<UserLoginDO>> getByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(userLoginService.getLoginRecordsByUserId(userId));
    }

    @GetMapping("/user/{userId}/active")
    public ResponseEntity<List<UserLoginDO>> getActiveByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(userLoginService.getActiveLoginRecordsByUserId(userId));
    }

    @PutMapping("/{id}/invalidate")
    public ResponseEntity<Boolean> invalidate(@PathVariable Long id) {
        return ResponseEntity.ok(userLoginService.invalidateLoginRecord(id));
    }

    @DeleteMapping("/expired")
    public ResponseEntity<Integer> deleteExpired() {
        return ResponseEntity.ok(userLoginService.deleteExpiredRecords(LocalDateTime.now()));
    }

    @DeleteMapping("/user/{userId}")
    public ResponseEntity<Boolean> deleteByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(userLoginService.deleteLoginRecordsByUserId(userId));
    }

    @GetMapping("/validate/{token}")
    public ResponseEntity<Map<String, Object>> validateToken(@PathVariable String token) {
        boolean valid = userLoginService.isTokenValid(token);
        boolean expired = userLoginService.isTokenExpired(token);
        Map<String, Object> result = new HashMap<>();
        result.put("valid", valid);
        result.put("expired", expired);
        return ResponseEntity.ok(result);
    }
}