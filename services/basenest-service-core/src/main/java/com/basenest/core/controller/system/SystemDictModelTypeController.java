package com.basenest.core.controller.system;

import com.basenest.core.annotations.SystemOperationLog;
import com.basenest.core.dao.dos.system.SystemDictModelTypeDO;
import com.basenest.core.service.ISystemDictModelTypeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * @ClassName SystemDictModelTypeController
 * @Description System dictionary model type controller
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@RestController
@RequestMapping("/system/dict/model-type")
@CrossOrigin(origins = "*")
public class SystemDictModelTypeController {

    @Autowired
    private ISystemDictModelTypeService systemDictModelTypeService;

    @SystemOperationLog(module = "dict", operation = "create")
    @PostMapping("/add")
    public ResponseEntity<Long> add(@RequestBody SystemDictModelTypeDO type) {
        return ResponseEntity.ok(systemDictModelTypeService.addType(type));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SystemDictModelTypeDO> getById(@PathVariable Long id) {
        SystemDictModelTypeDO type = systemDictModelTypeService.getTypeById(id);
        return type != null ? ResponseEntity.ok(type) : ResponseEntity.notFound().build();
    }

    @GetMapping("/code/{code}")
    public ResponseEntity<SystemDictModelTypeDO> getByCode(@PathVariable String code) {
        SystemDictModelTypeDO type = systemDictModelTypeService.getTypeByCode(code);
        return type != null ? ResponseEntity.ok(type) : ResponseEntity.notFound().build();
    }

    @GetMapping("/list")
    public ResponseEntity<List<SystemDictModelTypeDO>> getAll() {
        return ResponseEntity.ok(systemDictModelTypeService.getAllTypes());
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<SystemDictModelTypeDO>> getByStatus(@PathVariable Integer status) {
        return ResponseEntity.ok(systemDictModelTypeService.getTypesByStatus(status));
    }

    @SystemOperationLog(module = "dict", operation = "update")
    @PutMapping("/{id}")
    public ResponseEntity<Boolean> update(@PathVariable Long id, @RequestBody SystemDictModelTypeDO type) {
        type.setId(id);
        return ResponseEntity.ok(systemDictModelTypeService.updateType(type));
    }

    @SystemOperationLog(module = "dict", operation = "delete")
    @DeleteMapping("/{id}")
    public ResponseEntity<Boolean> delete(@PathVariable Long id) {
        return ResponseEntity.ok(systemDictModelTypeService.deleteType(id));
    }
}