package com.basenest.core.dao.mapper.system;

import com.basenest.core.dao.dos.system.SystemExchangeRateDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface SystemExchangeRateMapper {
    int insert(SystemExchangeRateDO rate);

    SystemExchangeRateDO selectById(@Param("id") Long id);

    List<SystemExchangeRateDO> selectAll();

    List<SystemExchangeRateDO> selectByCurrencyId(@Param("currencyId") Long currencyId);

    int update(SystemExchangeRateDO rate);

    int delete(@Param("id") Long id);

    int deletePhysical(@Param("id") Long id);
}