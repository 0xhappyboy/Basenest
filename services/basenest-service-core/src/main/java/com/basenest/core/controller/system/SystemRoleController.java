package com.basenest.core.controller.system;

import com.basenest.core.annotations.SystemOperationLog;
import com.basenest.core.dao.dos.system.SystemRoleDO;
import com.basenest.core.service.ISystemRoleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * @ClassName SystemRoleController
 * @Description System role controller
 * @Author happyboy
 * @Date 2026/11/16
 * @Version 1.0
 */
@RestController
@RequestMapping("/system/role")
@CrossOrigin(origins = "*")
public class SystemRoleController {

    @Autowired
    private ISystemRoleService systemRoleService;

    @SystemOperationLog(module = "role", operation = "create")
    @PostMapping
    public ResponseEntity<Long> create(@RequestBody SystemRoleDO role) {
        return ResponseEntity.ok(systemRoleService.addRole(role));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SystemRoleDO> getById(@PathVariable Long id) {
        SystemRoleDO role = systemRoleService.getRoleById(id);
        return role != null ? ResponseEntity.ok(role) : ResponseEntity.notFound().build();
    }

    @GetMapping("/code/{code}")
    public ResponseEntity<SystemRoleDO> getByCode(@PathVariable String code) {
        SystemRoleDO role = systemRoleService.getRoleByCode(code);
        return role != null ? ResponseEntity.ok(role) : ResponseEntity.notFound().build();
    }

    @GetMapping
    public ResponseEntity<List<SystemRoleDO>> getAll() {
        return ResponseEntity.ok(systemRoleService.getAllRoles());
    }

    @SystemOperationLog(module = "role", operation = "update")
    @PutMapping("/{id}")
    public ResponseEntity<Boolean> update(@PathVariable Long id, @RequestBody SystemRoleDO role) {
        role.setId(id);
        return ResponseEntity.ok(systemRoleService.updateRole(role));
    }

    @SystemOperationLog(module = "role", operation = "delete")
    @DeleteMapping("/{id}")
    public ResponseEntity<Boolean> delete(@PathVariable Long id) {
        return ResponseEntity.ok(systemRoleService.deleteRole(id));
    }

    // ----- role-permission -----

    @GetMapping("/{id}/permissions")
    public ResponseEntity<List<String>> getPermissionCodes(@PathVariable Long id) {
        return ResponseEntity.ok(systemRoleService.getPermissionCodesByRoleId(id));
    }

    @SystemOperationLog(module = "role", operation = "assign-permissions")
    @PutMapping("/{id}/permissions")
    public ResponseEntity<Boolean> assignPermissions(@PathVariable Long id,
                                                     @RequestBody List<String> permissionCodes) {
        return ResponseEntity.ok(systemRoleService.assignPermissions(id, permissionCodes));
    }

    @SystemOperationLog(module = "role", operation = "add-permission")
    @PostMapping("/{id}/permissions")
    public ResponseEntity<Boolean> addPermission(@PathVariable Long id,
                                                 @RequestParam String permissionCode) {
        return ResponseEntity.ok(systemRoleService.addPermission(id, permissionCode));
    }

    @SystemOperationLog(module = "role", operation = "remove-permission")
    @DeleteMapping("/{id}/permissions")
    public ResponseEntity<Boolean> removePermission(@PathVariable Long id,
                                                    @RequestParam String permissionCode) {
        return ResponseEntity.ok(systemRoleService.removePermission(id, permissionCode));
    }
}