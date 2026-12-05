package com.basenest.core.controller.system;

import com.basenest.core.annotations.SystemOperationLog;
import com.basenest.core.dao.dos.system.SystemDictModelBillingUnitDO;
import com.basenest.core.service.ISystemDictModelBillingUnitService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * @ClassName SystemDictModelBillingUnitController
 * @Description Model billing unit dictionary controller
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@RestController
@RequestMapping("/system/dict/model-billing-unit")
@CrossOrigin(origins = "*")
public class SystemDictModelBillingUnitController {

    @Autowired
    private ISystemDictModelBillingUnitService systemDictModelBillingUnitService;

    @SystemOperationLog(module = "dict", operation = "create")
    @PostMapping("/add")
    public ResponseEntity<Long> add(@RequestBody SystemDictModelBillingUnitDO unit) {
        return ResponseEntity.ok(systemDictModelBillingUnitService.addUnit(unit));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SystemDictModelBillingUnitDO> getById(@PathVariable Long id) {
        SystemDictModelBillingUnitDO unit = systemDictModelBillingUnitService.getUnitById(id);
        return unit != null ? ResponseEntity.ok(unit) : ResponseEntity.notFound().build();
    }

    @GetMapping("/list")
    public ResponseEntity<List<SystemDictModelBillingUnitDO>> getAll() {
        return ResponseEntity.ok(systemDictModelBillingUnitService.getAllUnits());
    }

    @GetMapping("/modality/{modality}")
    public ResponseEntity<List<SystemDictModelBillingUnitDO>> getByModality(@PathVariable String modality) {
        return ResponseEntity.ok(systemDictModelBillingUnitService.getUnitsByModality(modality));
    }

    @SystemOperationLog(module = "dict", operation = "update")
    @PutMapping("/{id}")
    public ResponseEntity<Boolean> update(@PathVariable Long id, @RequestBody SystemDictModelBillingUnitDO unit) {
        unit.setId(id);
        return ResponseEntity.ok(systemDictModelBillingUnitService.updateUnit(unit));
    }

    @SystemOperationLog(module = "dict", operation = "delete")
    @DeleteMapping("/{id}")
    public ResponseEntity<Boolean> delete(@PathVariable Long id) {
        return ResponseEntity.ok(systemDictModelBillingUnitService.deleteUnit(id));
    }
}