package com.basenest.core.controller.system;

import com.basenest.core.annotations.SystemOperationLog;
import com.basenest.core.dao.dos.system.SystemBillingDO;
import com.basenest.core.service.ISystemBillingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * @ClassName SystemBillingController
 * @Description System billing controller (credit billing per model unit)
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@RestController
@RequestMapping("/system/billing")
@CrossOrigin(origins = "*")
public class SystemBillingController {

    @Autowired
    private ISystemBillingService systemBillingService;

    @SystemOperationLog(module = "billing", operation = "create")
    @PostMapping
    public ResponseEntity<Long> create(@RequestBody SystemBillingDO billing) {
        return ResponseEntity.ok(systemBillingService.addBilling(billing));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SystemBillingDO> getById(@PathVariable Long id) {
        SystemBillingDO billing = systemBillingService.getBillingById(id);
        return billing != null ? ResponseEntity.ok(billing) : ResponseEntity.notFound().build();
    }

    @GetMapping("/list")
    public ResponseEntity<List<SystemBillingDO>> getAll() {
        return ResponseEntity.ok(systemBillingService.getAllBillings());
    }

    @GetMapping("/vendor/{vendorId}")
    public ResponseEntity<List<SystemBillingDO>> getByVendorId(@PathVariable Long vendorId) {
        return ResponseEntity.ok(systemBillingService.getBillingsByVendorId(vendorId));
    }

    @GetMapping("/model/{modelId}")
    public ResponseEntity<List<SystemBillingDO>> getByModelId(@PathVariable Long modelId) {
        return ResponseEntity.ok(systemBillingService.getBillingsByModelId(modelId));
    }

    @GetMapping("/vendor/{vendorId}/model/{modelId}")
    public ResponseEntity<List<SystemBillingDO>> getByVendorAndModel(@PathVariable Long vendorId, @PathVariable Long modelId) {
        return ResponseEntity.ok(systemBillingService.getBillingsByVendorAndModel(vendorId, modelId));
    }

    @SystemOperationLog(module = "billing", operation = "update")
    @PutMapping("/{id}")
    public ResponseEntity<Boolean> update(@PathVariable Long id, @RequestBody SystemBillingDO billing) {
        billing.setId(id);
        return ResponseEntity.ok(systemBillingService.updateBilling(billing));
    }

    @SystemOperationLog(module = "billing", operation = "delete")
    @DeleteMapping("/{id}")
    public ResponseEntity<Boolean> delete(@PathVariable Long id) {
        return ResponseEntity.ok(systemBillingService.deleteBilling(id));
    }
}