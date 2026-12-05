package com.basenest.core.service;

import com.basenest.core.dao.dos.system.SystemCurrencyDO;

import java.util.List;

public interface ISystemCurrencyService {
    Long addCurrency(SystemCurrencyDO currency);

    SystemCurrencyDO getCurrencyById(Long id);

    SystemCurrencyDO getCurrencyByCode(String currencyCode);

    List<SystemCurrencyDO> getAllCurrencies();

    boolean updateCurrency(SystemCurrencyDO currency);

    boolean deleteCurrency(Long id);
}