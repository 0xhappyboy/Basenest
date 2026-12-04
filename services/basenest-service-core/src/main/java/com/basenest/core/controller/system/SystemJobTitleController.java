package com.basenest.core.controller.system;

import com.basenest.core.annotations.SystemOperationLog;
import com.basenest.core.dao.dos.system.SystemJobTitleDO;
import com.basenest.core.service.ISystemJobTitleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * @ClassName SystemJobTitleController
 * @Description System job title controller
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
@RestController
@RequestMapping("/system/job-title")
@CrossOrigin(origins = "*")
public class SystemJobTitleController {

    @Autowired
    private ISystemJobTitleService systemJobTitleService;

    @SystemOperationLog(module = "job", operation = "create")
    @PostMapping
    public ResponseEntity<Long> create(@RequestBody SystemJobTitleDO jobTitle) {
        return ResponseEntity.ok(systemJobTitleService.addJobTitle(jobTitle));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SystemJobTitleDO> getById(@PathVariable Long id) {
        SystemJobTitleDO jobTitle = systemJobTitleService.getJobTitleById(id);
        return jobTitle != null ? ResponseEntity.ok(jobTitle) : ResponseEntity.notFound().build();
    }

    @GetMapping("/code/{code}")
    public ResponseEntity<SystemJobTitleDO> getByCode(@PathVariable String code) {
        SystemJobTitleDO jobTitle = systemJobTitleService.getJobTitleByCode(code);
        return jobTitle != null ? ResponseEntity.ok(jobTitle) : ResponseEntity.notFound().build();
    }

    @GetMapping
    public ResponseEntity<List<SystemJobTitleDO>> getAll() {
        return ResponseEntity.ok(systemJobTitleService.getAllJobTitles());
    }

    @SystemOperationLog(module = "job", operation = "update")
    @PutMapping("/{id}")
    public ResponseEntity<Boolean> update(@PathVariable Long id, @RequestBody SystemJobTitleDO jobTitle) {
        jobTitle.setId(id);
        return ResponseEntity.ok(systemJobTitleService.updateJobTitle(jobTitle));
    }

    @SystemOperationLog(module = "job", operation = "delete")
    @DeleteMapping("/{id}")
    public ResponseEntity<Boolean> delete(@PathVariable Long id) {
        return ResponseEntity.ok(systemJobTitleService.deleteJobTitle(id));
    }
}