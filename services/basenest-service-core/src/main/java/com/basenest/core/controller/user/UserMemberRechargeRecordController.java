package com.basenest.core.controller.user;

import com.basenest.core.bo.user.UserMemberRechargeRecordBO;
import com.basenest.core.dao.dos.user.UserMemberRechargeRecordDO;
import com.basenest.core.service.IUserMemberRechargeRecordService;
import com.basenest.core.vo.user.UserMemberRechargeRecordVO;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

/**
 * @ClassName UserMemberRechargeRecordController
 * @Description User member recharge record controller
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@RestController
@RequestMapping("/user/member-recharge-record")
@CrossOrigin(origins = "*")
public class UserMemberRechargeRecordController {

    @Autowired
    private IUserMemberRechargeRecordService userMemberRechargeRecordService;

    @PostMapping("/add")
    public ResponseEntity<Long> add(@RequestBody UserMemberRechargeRecordDO record) {
        return ResponseEntity.ok(userMemberRechargeRecordService.addRecord(record));
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserMemberRechargeRecordVO> getById(@PathVariable Long id) {
        UserMemberRechargeRecordBO recordBO = userMemberRechargeRecordService.getRecordById(id);
        if (recordBO == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(convertToVO(recordBO));
    }

    @GetMapping("/list")
    public ResponseEntity<List<UserMemberRechargeRecordVO>> getAll() {
        List<UserMemberRechargeRecordBO> recordBOList = userMemberRechargeRecordService.getAllRecords();
        List<UserMemberRechargeRecordVO> recordVOList = recordBOList.stream()
                .map(this::convertToVO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(recordVOList);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<UserMemberRechargeRecordVO>> getByUserId(@PathVariable Long userId) {
        List<UserMemberRechargeRecordBO> recordBOList = userMemberRechargeRecordService.getRecordsByUserId(userId);
        List<UserMemberRechargeRecordVO> recordVOList = recordBOList.stream()
                .map(this::convertToVO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(recordVOList);
    }

    @GetMapping("/tenant/{tenantId}")
    public ResponseEntity<List<UserMemberRechargeRecordVO>> getByTenantId(@PathVariable Long tenantId) {
        List<UserMemberRechargeRecordBO> recordBOList = userMemberRechargeRecordService.getRecordsByTenantId(tenantId);
        List<UserMemberRechargeRecordVO> recordVOList = recordBOList.stream()
                .map(this::convertToVO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(recordVOList);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Boolean> update(@PathVariable Long id, @RequestBody UserMemberRechargeRecordDO record) {
        record.setId(id);
        return ResponseEntity.ok(userMemberRechargeRecordService.updateRecord(record));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Boolean> delete(@PathVariable Long id) {
        return ResponseEntity.ok(userMemberRechargeRecordService.deleteRecord(id));
    }

    private UserMemberRechargeRecordVO convertToVO(UserMemberRechargeRecordBO recordBO) {
        UserMemberRechargeRecordVO recordVO = new UserMemberRechargeRecordVO();
        BeanUtils.copyProperties(recordBO, recordVO);
        return recordVO;
    }
}