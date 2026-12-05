package com.basenest.core.dao.mapper.system;

import com.basenest.core.dao.dos.ai.AiModelBillingDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface AiModelBillingMapper {
    int insert(AiModelBillingDO billing);

    AiModelBillingDO selectById(@Param("id") Long id);

    List<AiModelBillingDO> selectAll();

    List<AiModelBillingDO> selectByVendorId(@Param("vendorId") Long vendorId);

    List<AiModelBillingDO> selectByModelId(@Param("modelId") Long modelId);

    List<AiModelBillingDO> selectByVendorAndModel(@Param("vendorId") Long vendorId, @Param("modelId") Long modelId);

    int update(AiModelBillingDO billing);

    int delete(@Param("id") Long id);
}