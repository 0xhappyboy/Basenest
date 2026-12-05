package com.basenest.core.service.impl;

import com.basenest.core.dao.dos.system.SystemExchangeRateDO;
import com.basenest.core.dao.mapper.system.SystemExchangeRateMapper;
import com.basenest.core.service.ISystemExchangeRateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * @ClassName SystemExchangeRateServiceImpl
 * @Description Exchange rate service impl
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@Service
@Transactional
public class SystemExchangeRateServiceImpl implements ISystemExchangeRateService {

    @Autowired
    private SystemExchangeRateMapper systemExchangeRateMapper;

    @Override
    public Long addRate(SystemExchangeRateDO rate) {
        if (rate.getStatus() == null) rate.setStatus(1);
        if (rate.getIsDeleted() == null) rate.setIsDeleted(0);
        systemExchangeRateMapper.insert(rate);
        return rate.getId();
    }

    @Override
    public SystemExchangeRateDO getRateById(Long id) {
        return systemExchangeRateMapper.selectById(id);
    }

    @Override
    public List<SystemExchangeRateDO> getAllRates() {
        return systemExchangeRateMapper.selectAll();
    }

    @Override
    public List<SystemExchangeRateDO> getRatesByCurrencyId(Long currencyId) {
        return systemExchangeRateMapper.selectByCurrencyId(currencyId);
    }

    @Override
    public boolean updateRate(SystemExchangeRateDO rate) {
        return systemExchangeRateMapper.update(rate) > 0;
    }

    @Override
    public boolean deleteRate(Long id) {
        return systemExchangeRateMapper.deletePhysical(id) > 0;
    }
}