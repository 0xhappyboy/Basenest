package com.basenest.core.controller.system;

import com.basenest.core.annotations.SystemOperationLog;
import com.basenest.core.dao.dos.system.SystemMemberBillingDO;
import com.basenest.core.service.ISystemMemberBillingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * @ClassName SystemMemberBillingController
 * @Description System member billing controller
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@RestController
@RequestMapping("/system/member-billing")
@CrossOrigin(origins = "*")
public class SystemMemberBillingController {

    @Autowired
    private ISystemMemberBillingService systemMemberBillingService;

    @SystemOperationLog(module = "economy", operation = "create")
    @PostMapping("/add")
    public ResponseEntity<Long> add(@RequestBody SystemMemberBillingDO billing) {
        return ResponseEntity.ok(systemMemberBillingService.addBilling(billing));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SystemMemberBillingDO> getById(@PathVariable Long id) {
        SystemMemberBillingDO billing = systemMemberBillingService.getBillingById(id);
        return billing != null ? ResponseEntity.ok(billing) : ResponseEntity.notFound().build();
    }

    @GetMapping("/list")
    public ResponseEntity<List<SystemMemberBillingDO>> getAll() {
        return ResponseEntity.ok(systemMemberBillingService.getAllBillings());
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<SystemMemberBillingDO>> getByStatus(@PathVariable Integer status) {
        return ResponseEntity.ok(systemMemberBillingService.getBillingsByStatus(status));
    }

    @GetMapping("/member-type/{memberTypeId}")
    public ResponseEntity<List<SystemMemberBillingDO>> getByMemberTypeId(@PathVariable Long memberTypeId) {
        return ResponseEntity.ok(systemMemberBillingService.getBillingsByMemberTypeId(memberTypeId));
    }

    @SystemOperationLog(module = "economy", operation = "update")
    @PutMapping("/{id}")
    public ResponseEntity<Boolean> update(@PathVariable Long id, @RequestBody SystemMemberBillingDO billing) {
        billing.setId(id);
        return ResponseEntity.ok(systemMemberBillingService.updateBilling(billing));
    }

    @SystemOperationLog(module = "economy", operation = "delete")
    @DeleteMapping("/{id}")
    public ResponseEntity<Boolean> delete(@PathVariable Long id) {
        return ResponseEntity.ok(systemMemberBillingService.deleteBilling(id));
    }
}