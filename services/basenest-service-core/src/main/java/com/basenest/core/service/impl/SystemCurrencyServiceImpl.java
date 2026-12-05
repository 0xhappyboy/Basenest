package com.basenest.core.service.impl;

import com.basenest.core.dao.dos.system.SystemCurrencyDO;
import com.basenest.core.dao.mapper.system.SystemCurrencyMapper;
import com.basenest.core.service.ISystemCurrencyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * @ClassName SystemCurrencyServiceImpl
 * @Description Fiat currency service impl
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@Service
@Transactional
public class SystemCurrencyServiceImpl implements ISystemCurrencyService {

    @Autowired
    private SystemCurrencyMapper systemCurrencyMapper;

    @Override
    public Long addCurrency(SystemCurrencyDO currency) {
        if (currency.getStatus() == null) currency.setStatus(1);
        if (currency.getIsDeleted() == null) currency.setIsDeleted(0);
        systemCurrencyMapper.insert(currency);
        return currency.getId();
    }

    @Override
    public SystemCurrencyDO getCurrencyById(Long id) {
        return systemCurrencyMapper.selectById(id);
    }

    @Override
    public SystemCurrencyDO getCurrencyByCode(String currencyCode) {
        return systemCurrencyMapper.selectByCode(currencyCode);
    }

    @Override
    public List<SystemCurrencyDO> getAllCurrencies() {
        return systemCurrencyMapper.selectAll();
    }

    @Override
    public boolean updateCurrency(SystemCurrencyDO currency) {
        return systemCurrencyMapper.update(currency) > 0;
    }

    @Override
    public boolean deleteCurrency(Long id) {
        return systemCurrencyMapper.delete(id) > 0;
    }
}