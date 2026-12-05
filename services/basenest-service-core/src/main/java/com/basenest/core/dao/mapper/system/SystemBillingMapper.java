package com.basenest.core.dao.mapper.system;

import com.basenest.core.dao.dos.system.SystemBillingDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface SystemBillingMapper {
    int insert(SystemBillingDO billing);

    SystemBillingDO selectById(@Param("id") Long id);

    List<SystemBillingDO> selectAll();

    List<SystemBillingDO> selectByVendorId(@Param("vendorId") Long vendorId);

    List<SystemBillingDO> selectByModelId(@Param("modelId") Long modelId);

    List<SystemBillingDO> selectByVendorAndModel(@Param("vendorId") Long vendorId, @Param("modelId") Long modelId);

    int update(SystemBillingDO billing);

    int delete(@Param("id") Long id);
}