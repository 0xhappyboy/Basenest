package com.basenest.core.dao.mapper.system;

import com.basenest.core.dao.dos.system.SystemCurrencyDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface SystemCurrencyMapper {
    int insert(SystemCurrencyDO currency);

    SystemCurrencyDO selectById(@Param("id") Long id);

    SystemCurrencyDO selectByCode(@Param("currencyCode") String currencyCode);

    List<SystemCurrencyDO> selectAll();

    int update(SystemCurrencyDO currency);

    int delete(@Param("id") Long id);
}