package com.basenest.core.dao.mapper.system;

import com.basenest.core.dao.dos.system.SystemJobTitleDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * @ClassName SystemJobTitleMapper
 * @Description System job title mapper
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
@Mapper
public interface SystemJobTitleMapper {
    int insert(@Param("systemJobTitleDO") SystemJobTitleDO systemJobTitleDO);

    SystemJobTitleDO selectById(@Param("id") Long id);

    SystemJobTitleDO selectByCode(@Param("code") String code);

    List<SystemJobTitleDO> selectAll();

    int update(@Param("systemJobTitleDO") SystemJobTitleDO systemJobTitleDO);

    int delete(@Param("id") Long id);
}