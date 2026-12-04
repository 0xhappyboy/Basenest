package com.basenest.core.controller.user;

import com.basenest.core.dao.dos.user.UserIntegralRechargeRecordDO;
import com.basenest.core.service.IUserIntegralRechargeRecordService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * @ClassName UserIntegralRechargeRecordController
 * @Description User integral recharge record controller
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@RestController
@RequestMapping("/user/integral-recharge-record")
@CrossOrigin(origins = "*")
public class UserIntegralRechargeRecordController {

    @Autowired
    private IUserIntegralRechargeRecordService userIntegralRechargeRecordService;

    @PostMapping("/add")
    public ResponseEntity<Long> add(@RequestBody UserIntegralRechargeRecordDO record) {
        return ResponseEntity.ok(userIntegralRechargeRecordService.addRecord(record));
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserIntegralRechargeRecordDO> getById(@PathVariable Long id) {
        UserIntegralRechargeRecordDO record = userIntegralRechargeRecordService.getRecordById(id);
        return record != null ? ResponseEntity.ok(record) : ResponseEntity.notFound().build();
    }

    @GetMapping("/list")
    public ResponseEntity<List<UserIntegralRechargeRecordDO>> getAll() {
        return ResponseEntity.ok(userIntegralRechargeRecordService.getAllRecords());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<UserIntegralRechargeRecordDO>> getByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(userIntegralRechargeRecordService.getRecordsByUserId(userId));
    }

    @GetMapping("/tenant/{tenantId}")
    public ResponseEntity<List<UserIntegralRechargeRecordDO>> getByTenantId(@PathVariable Long tenantId) {
        return ResponseEntity.ok(userIntegralRechargeRecordService.getRecordsByTenantId(tenantId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Boolean> update(@PathVariable Long id, @RequestBody UserIntegralRechargeRecordDO record) {
        record.setId(id);
        return ResponseEntity.ok(userIntegralRechargeRecordService.updateRecord(record));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Boolean> delete(@PathVariable Long id) {
        return ResponseEntity.ok(userIntegralRechargeRecordService.deleteRecord(id));
    }
}