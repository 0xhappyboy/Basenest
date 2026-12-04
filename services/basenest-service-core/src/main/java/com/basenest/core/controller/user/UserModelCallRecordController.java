package com.basenest.core.controller.user;

import com.basenest.core.dao.dos.user.UserModelCallRecordDO;
import com.basenest.core.service.IUserModelCallRecordService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * @ClassName UserModelCallRecordController
 * @Description User model call record controller
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@RestController
@RequestMapping("/user/model-call-record")
@CrossOrigin(origins = "*")
public class UserModelCallRecordController {

    @Autowired
    private IUserModelCallRecordService userModelCallRecordService;

    @PostMapping("/add")
    public ResponseEntity<Long> add(@RequestBody UserModelCallRecordDO record) {
        return ResponseEntity.ok(userModelCallRecordService.addRecord(record));
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserModelCallRecordDO> getById(@PathVariable Long id) {
        UserModelCallRecordDO record = userModelCallRecordService.getRecordById(id);
        return record != null ? ResponseEntity.ok(record) : ResponseEntity.notFound().build();
    }

    @GetMapping("/list")
    public ResponseEntity<List<UserModelCallRecordDO>> getAll() {
        return ResponseEntity.ok(userModelCallRecordService.getAllRecords());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<UserModelCallRecordDO>> getByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(userModelCallRecordService.getRecordsByUserId(userId));
    }

    @GetMapping("/app/{applicationId}")
    public ResponseEntity<List<UserModelCallRecordDO>> getByApplicationId(@PathVariable Long applicationId) {
        return ResponseEntity.ok(userModelCallRecordService.getRecordsByApplicationId(applicationId));
    }

    @GetMapping("/model/{modelId}")
    public ResponseEntity<List<UserModelCallRecordDO>> getByModelId(@PathVariable Long modelId) {
        return ResponseEntity.ok(userModelCallRecordService.getRecordsByModelId(modelId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Boolean> update(@PathVariable Long id, @RequestBody UserModelCallRecordDO record) {
        record.setId(id);
        return ResponseEntity.ok(userModelCallRecordService.updateRecord(record));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Boolean> delete(@PathVariable Long id) {
        return ResponseEntity.ok(userModelCallRecordService.deleteRecord(id));
    }
}