package com.basenest.core.dao.mapper.system;

import com.basenest.core.dao.dos.system.SystemWorkingModelDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * @ClassName SystemWorkingModelMapper
 * @Description Working model mapper
 * @Author happyboy
 * @Date 2026/12/6
 * @Version 1.0
 */
@Mapper
public interface SystemWorkingModelMapper {

    int insert(@Param("systemWorkingModelDO") SystemWorkingModelDO systemWorkingModelDO);

    SystemWorkingModelDO selectById(@Param("id") Long id);

    SystemWorkingModelDO selectByVendorAndModel(@Param("vendorId") Long vendorId, @Param("modelId") Long modelId);

    List<SystemWorkingModelDO> selectAll();

    List<SystemWorkingModelDO> selectByVendorId(@Param("vendorId") Long vendorId);

    List<SystemWorkingModelDO> selectByStatus(@Param("status") Integer status);

    int update(@Param("systemWorkingModelDO") SystemWorkingModelDO systemWorkingModelDO);

    int delete(@Param("id") Long id);

    int deletePhysical(@Param("id") Long id);
}