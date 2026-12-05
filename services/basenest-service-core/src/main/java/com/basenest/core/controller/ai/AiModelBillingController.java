package com.basenest.core.controller.ai;

import com.basenest.core.annotations.SystemOperationLog;
import com.basenest.core.dao.dos.ai.AiModelBillingDO;
import com.basenest.core.service.IAiModelBillingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * @ClassName AiModelBillingController
 * @Description AI model billing controller (vendor model fiat price)
 * @Author happyboy
 * @Date 2026/11/19
 * @Version 1.0
 */
@RestController
@RequestMapping("/ai/billing")
@CrossOrigin(origins = "*")
public class AiModelBillingController {

    @Autowired
    private IAiModelBillingService aiModelBillingService;

    @SystemOperationLog(module = "model-billing", operation = "create")
    @PostMapping
    public ResponseEntity<Long> create(@RequestBody AiModelBillingDO billing) {
        return ResponseEntity.ok(aiModelBillingService.addBilling(billing));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AiModelBillingDO> getById(@PathVariable Long id) {
        AiModelBillingDO billing = aiModelBillingService.getBillingById(id);
        return billing != null ? ResponseEntity.ok(billing) : ResponseEntity.notFound().build();
    }

    @GetMapping
    public ResponseEntity<List<AiModelBillingDO>> getAll() {
        return ResponseEntity.ok(aiModelBillingService.getAllBillings());
    }

    @GetMapping("/vendor/{vendorId}")
    public ResponseEntity<List<AiModelBillingDO>> getByVendorId(@PathVariable Long vendorId) {
        return ResponseEntity.ok(aiModelBillingService.getBillingsByVendorId(vendorId));
    }

    @GetMapping("/model/{modelId}")
    public ResponseEntity<List<AiModelBillingDO>> getByModelId(@PathVariable Long modelId) {
        return ResponseEntity.ok(aiModelBillingService.getBillingsByModelId(modelId));
    }

    @GetMapping("/vendor/{vendorId}/model/{modelId}")
    public ResponseEntity<List<AiModelBillingDO>> getByVendorAndModel(@PathVariable Long vendorId, @PathVariable Long modelId) {
        return ResponseEntity.ok(aiModelBillingService.getBillingsByVendorAndModel(vendorId, modelId));
    }

    @SystemOperationLog(module = "model-billing", operation = "update")
    @PutMapping("/{id}")
    public ResponseEntity<Boolean> update(@PathVariable Long id, @RequestBody AiModelBillingDO billing) {
        billing.setId(id);
        return ResponseEntity.ok(aiModelBillingService.updateBilling(billing));
    }

    @SystemOperationLog(module = "model-billing", operation = "delete")
    @DeleteMapping("/{id}")
    public ResponseEntity<Boolean> delete(@PathVariable Long id) {
        return ResponseEntity.ok(aiModelBillingService.deleteBilling(id));
    }
}