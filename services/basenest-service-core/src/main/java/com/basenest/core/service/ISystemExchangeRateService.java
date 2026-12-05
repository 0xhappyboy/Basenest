package com.basenest.core.service;

import com.basenest.core.dao.dos.system.SystemExchangeRateDO;

import java.util.List;

public interface ISystemExchangeRateService {
    Long addRate(SystemExchangeRateDO rate);

    SystemExchangeRateDO getRateById(Long id);

    List<SystemExchangeRateDO> getAllRates();

    List<SystemExchangeRateDO> getRatesByCurrencyId(Long currencyId);

    boolean updateRate(SystemExchangeRateDO rate);

    boolean deleteRate(Long id);
}