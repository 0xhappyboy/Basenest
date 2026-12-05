package com.basenest.core.controller.system;

import com.basenest.core.annotations.SystemOperationLog;
import com.basenest.core.dao.dos.system.SystemCurrencyDO;
import com.basenest.core.service.ISystemCurrencyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * @ClassName SystemCurrencyController
 * @Description Fiat currency controller
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@RestController
@RequestMapping("/system/currency")
@CrossOrigin(origins = "*")
public class SystemCurrencyController {

    @Autowired
    private ISystemCurrencyService systemCurrencyService;

    @SystemOperationLog(module = "currency", operation = "create")
    @PostMapping
    public ResponseEntity<Long> create(@RequestBody SystemCurrencyDO currency) {
        return ResponseEntity.ok(systemCurrencyService.addCurrency(currency));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SystemCurrencyDO> getById(@PathVariable Long id) {
        SystemCurrencyDO currency = systemCurrencyService.getCurrencyById(id);
        return currency != null ? ResponseEntity.ok(currency) : ResponseEntity.notFound().build();
    }

    @GetMapping("/code/{currencyCode}")
    public ResponseEntity<SystemCurrencyDO> getByCode(@PathVariable String currencyCode) {
        SystemCurrencyDO currency = systemCurrencyService.getCurrencyByCode(currencyCode);
        return currency != null ? ResponseEntity.ok(currency) : ResponseEntity.notFound().build();
    }

    @GetMapping("/list")
    public ResponseEntity<List<SystemCurrencyDO>> getAll() {
        return ResponseEntity.ok(systemCurrencyService.getAllCurrencies());
    }

    @SystemOperationLog(module = "currency", operation = "update")
    @PutMapping("/{id}")
    public ResponseEntity<Boolean> update(@PathVariable Long id, @RequestBody SystemCurrencyDO currency) {
        currency.setId(id);
        return ResponseEntity.ok(systemCurrencyService.updateCurrency(currency));
    }

    @SystemOperationLog(module = "currency", operation = "delete")
    @DeleteMapping("/{id}")
    public ResponseEntity<Boolean> delete(@PathVariable Long id) {
        return ResponseEntity.ok(systemCurrencyService.deleteCurrency(id));
    }
}