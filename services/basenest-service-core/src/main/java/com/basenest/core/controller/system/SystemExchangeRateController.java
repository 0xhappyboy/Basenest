package com.basenest.core.controller.system;

import com.basenest.core.annotations.SystemOperationLog;
import com.basenest.core.dao.dos.system.SystemExchangeRateDO;
import com.basenest.core.service.ISystemExchangeRateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * @ClassName SystemExchangeRateController
 * @Description Exchange rate controller (fiat to credit)
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@RestController
@RequestMapping("/system/exchange-rate")
@CrossOrigin(origins = "*")
public class SystemExchangeRateController {

    @Autowired
    private ISystemExchangeRateService systemExchangeRateService;

    @SystemOperationLog(module = "exchange-rate", operation = "create")
    @PostMapping
    public ResponseEntity<Long> create(@RequestBody SystemExchangeRateDO rate) {
        return ResponseEntity.ok(systemExchangeRateService.addRate(rate));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SystemExchangeRateDO> getById(@PathVariable Long id) {
        SystemExchangeRateDO rate = systemExchangeRateService.getRateById(id);
        return rate != null ? ResponseEntity.ok(rate) : ResponseEntity.notFound().build();
    }

    @GetMapping("/list")
    public ResponseEntity<List<SystemExchangeRateDO>> getAll() {
        return ResponseEntity.ok(systemExchangeRateService.getAllRates());
    }

    @GetMapping("/currency/{currencyId}")
    public ResponseEntity<List<SystemExchangeRateDO>> getByCurrencyId(@PathVariable Long currencyId) {
        return ResponseEntity.ok(systemExchangeRateService.getRatesByCurrencyId(currencyId));
    }

    @SystemOperationLog(module = "exchange-rate", operation = "update")
    @PutMapping("/{id}")
    public ResponseEntity<Boolean> update(@PathVariable Long id, @RequestBody SystemExchangeRateDO rate) {
        rate.setId(id);
        return ResponseEntity.ok(systemExchangeRateService.updateRate(rate));
    }

    @SystemOperationLog(module = "exchange-rate", operation = "delete")
    @DeleteMapping("/{id}")
    public ResponseEntity<Boolean> delete(@PathVariable Long id) {
        return ResponseEntity.ok(systemExchangeRateService.deleteRate(id));
    }
}