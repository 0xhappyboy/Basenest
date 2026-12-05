package com.basenest.core.dao.mapper.system;

import com.basenest.core.dao.dos.system.SystemDictModelTypeDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * @ClassName SystemDictModelTypeMapper
 * @Description System dictionary model type mapper
 * @Author happyboy
 * @Date 2026/12/5
 * @Version 1.0
 */
@Mapper
public interface SystemDictModelTypeMapper {
    int insert(@Param("systemDictModelTypeDO") SystemDictModelTypeDO systemDictModelTypeDO);

    SystemDictModelTypeDO selectById(@Param("id") Long id);

    SystemDictModelTypeDO selectByCode(@Param("code") String code);

    List<SystemDictModelTypeDO> selectAll();

    List<SystemDictModelTypeDO> selectByStatus(@Param("status") Integer status);

    int update(@Param("systemDictModelTypeDO") SystemDictModelTypeDO systemDictModelTypeDO);

    int delete(@Param("id") Long id);
}