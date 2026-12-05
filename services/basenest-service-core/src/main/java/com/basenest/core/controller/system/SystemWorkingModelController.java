package com.basenest.core.controller.system;

import com.basenest.core.annotations.SystemOperationLog;
import com.basenest.core.dao.dos.system.SystemWorkingModelDO;
import com.basenest.core.service.ISystemWorkingModelService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * @ClassName SystemWorkingModelController
 * @Description Working model controller
 * @Author happyboy
 * @Date 2026/12/6
 * @Version 1.0
 */
@RestController
@RequestMapping("/system/working-model")
@CrossOrigin(origins = "*")
public class SystemWorkingModelController {

    @Autowired
    private ISystemWorkingModelService systemWorkingModelService;

    @SystemOperationLog(module = "working-model", operation = "create")
    @PostMapping
    public ResponseEntity<Long> create(@RequestBody SystemWorkingModelDO workingModel) {
        return ResponseEntity.ok(systemWorkingModelService.addWorkingModel(workingModel));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SystemWorkingModelDO> getById(@PathVariable Long id) {
        SystemWorkingModelDO workingModel = systemWorkingModelService.getWorkingModelById(id);
        return workingModel != null ? ResponseEntity.ok(workingModel) : ResponseEntity.notFound().build();
    }

    @GetMapping("/vendor/{vendorId}/model/{modelId}")
    public ResponseEntity<SystemWorkingModelDO> getByVendorAndModel(@PathVariable Long vendorId,
                                                                    @PathVariable Long modelId) {
        SystemWorkingModelDO workingModel = systemWorkingModelService.getWorkingModelByVendorAndModel(vendorId, modelId);
        return workingModel != null ? ResponseEntity.ok(workingModel) : ResponseEntity.notFound().build();
    }

    @GetMapping("/list")
    public ResponseEntity<List<SystemWorkingModelDO>> getAll() {
        return ResponseEntity.ok(systemWorkingModelService.getAllWorkingModels());
    }

    @GetMapping("/vendor/{vendorId}")
    public ResponseEntity<List<SystemWorkingModelDO>> getByVendorId(@PathVariable Long vendorId) {
        return ResponseEntity.ok(systemWorkingModelService.getWorkingModelsByVendorId(vendorId));
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<SystemWorkingModelDO>> getByStatus(@PathVariable Integer status) {
        return ResponseEntity.ok(systemWorkingModelService.getWorkingModelsByStatus(status));
    }

    @SystemOperationLog(module = "working-model", operation = "update")
    @PutMapping("/{id}")
    public ResponseEntity<Boolean> update(@PathVariable Long id, @RequestBody SystemWorkingModelDO workingModel) {
        workingModel.setId(id);
        return ResponseEntity.ok(systemWorkingModelService.updateWorkingModel(workingModel));
    }

    @SystemOperationLog(module = "working-model", operation = "delete")
    @DeleteMapping("/{id}")
    public ResponseEntity<Boolean> delete(@PathVariable Long id) {
        return ResponseEntity.ok(systemWorkingModelService.deleteWorkingModel(id));
    }
}