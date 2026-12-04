package com.basenest.core.controller.system;

import com.basenest.core.annotations.SystemOperationLog;
import com.basenest.core.dao.dos.system.SystemDeptDO;
import com.basenest.core.service.ISystemDeptService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * @ClassName SystemDeptController
 * @Description System department controller
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
@RestController
@RequestMapping("/system/dept")
@CrossOrigin(origins = "*")
public class SystemDeptController {

    @Autowired
    private ISystemDeptService systemDeptService;

    @SystemOperationLog(module = "dept", operation = "create")
    @PostMapping
    public ResponseEntity<Long> create(@RequestBody SystemDeptDO dept) {
        return ResponseEntity.ok(systemDeptService.addDept(dept));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SystemDeptDO> getById(@PathVariable Long id) {
        SystemDeptDO dept = systemDeptService.getDeptById(id);
        return dept != null ? ResponseEntity.ok(dept) : ResponseEntity.notFound().build();
    }

    @GetMapping("/code/{code}")
    public ResponseEntity<SystemDeptDO> getByCode(@PathVariable String code) {
        SystemDeptDO dept = systemDeptService.getDeptByCode(code);
        return dept != null ? ResponseEntity.ok(dept) : ResponseEntity.notFound().build();
    }

    @GetMapping
    public ResponseEntity<List<SystemDeptDO>> getAll() {
        return ResponseEntity.ok(systemDeptService.getAllDepts());
    }

    @GetMapping("/parent/{parentId}")
    public ResponseEntity<List<SystemDeptDO>> getByParentId(@PathVariable Long parentId) {
        return ResponseEntity.ok(systemDeptService.getDeptsByParentId(parentId));
    }

    @SystemOperationLog(module = "dept", operation = "update")
    @PutMapping("/{id}")
    public ResponseEntity<Boolean> update(@PathVariable Long id, @RequestBody SystemDeptDO dept) {
        dept.setId(id);
        return ResponseEntity.ok(systemDeptService.updateDept(dept));
    }

    @SystemOperationLog(module = "dept", operation = "delete")
    @DeleteMapping("/{id}")
    public ResponseEntity<Boolean> delete(@PathVariable Long id) {
        return ResponseEntity.ok(systemDeptService.deleteDept(id));
    }
}