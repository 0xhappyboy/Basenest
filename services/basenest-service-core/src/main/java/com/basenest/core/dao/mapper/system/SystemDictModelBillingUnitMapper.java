package com.basenest.core.dao.mapper.system;

import com.basenest.core.dao.dos.system.SystemDictModelBillingUnitDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface SystemDictModelBillingUnitMapper {
    int insert(SystemDictModelBillingUnitDO unit);

    SystemDictModelBillingUnitDO selectById(@Param("id") Long id);

    List<SystemDictModelBillingUnitDO> selectAll();

    List<SystemDictModelBillingUnitDO> selectByModality(@Param("modality") String modality);

    int update(SystemDictModelBillingUnitDO unit);

    int delete(@Param("id") Long id);
}