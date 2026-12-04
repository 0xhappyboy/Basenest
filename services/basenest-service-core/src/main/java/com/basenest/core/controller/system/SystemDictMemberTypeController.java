package com.basenest.core.controller.system;

import com.basenest.core.annotations.SystemOperationLog;
import com.basenest.core.dao.dos.system.SystemDictMemberTypeDO;
import com.basenest.core.service.ISystemDictMemberTypeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * @ClassName SystemDictMemberTypeController
 * @Description System dictionary member type controller
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@RestController
@RequestMapping("/system/dict/member-type")
@CrossOrigin(origins = "*")
public class SystemDictMemberTypeController {

    @Autowired
    private ISystemDictMemberTypeService systemDictMemberTypeService;

    @SystemOperationLog(module = "dict", operation = "create")
    @PostMapping("/add")
    public ResponseEntity<Long> add(@RequestBody SystemDictMemberTypeDO type) {
        return ResponseEntity.ok(systemDictMemberTypeService.addType(type));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SystemDictMemberTypeDO> getById(@PathVariable Long id) {
        SystemDictMemberTypeDO type = systemDictMemberTypeService.getTypeById(id);
        return type != null ? ResponseEntity.ok(type) : ResponseEntity.notFound().build();
    }

    @GetMapping("/code/{code}")
    public ResponseEntity<SystemDictMemberTypeDO> getByCode(@PathVariable String code) {
        SystemDictMemberTypeDO type = systemDictMemberTypeService.getTypeByCode(code);
        return type != null ? ResponseEntity.ok(type) : ResponseEntity.notFound().build();
    }

    @GetMapping("/list")
    public ResponseEntity<List<SystemDictMemberTypeDO>> getAll() {
        return ResponseEntity.ok(systemDictMemberTypeService.getAllTypes());
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<SystemDictMemberTypeDO>> getByStatus(@PathVariable Integer status) {
        return ResponseEntity.ok(systemDictMemberTypeService.getTypesByStatus(status));
    }

    @SystemOperationLog(module = "dict", operation = "update")
    @PutMapping("/{id}")
    public ResponseEntity<Boolean> update(@PathVariable Long id, @RequestBody SystemDictMemberTypeDO type) {
        type.setId(id);
        return ResponseEntity.ok(systemDictMemberTypeService.updateType(type));
    }

    @SystemOperationLog(module = "dict", operation = "delete")
    @DeleteMapping("/{id}")
    public ResponseEntity<Boolean> delete(@PathVariable Long id) {
        return ResponseEntity.ok(systemDictMemberTypeService.deleteType(id));
    }
}