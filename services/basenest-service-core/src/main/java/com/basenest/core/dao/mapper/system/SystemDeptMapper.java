package com.basenest.core.dao.mapper.system;

import com.basenest.core.dao.dos.system.SystemDeptDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * @ClassName SystemDeptMapper
 * @Description System department mapper
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
@Mapper
public interface SystemDeptMapper {
    int insert(@Param("systemDeptDO") SystemDeptDO systemDeptDO);

    SystemDeptDO selectById(@Param("id") Long id);

    SystemDeptDO selectByCode(@Param("code") String code);

    List<SystemDeptDO> selectAll();

    List<SystemDeptDO> selectByParentId(@Param("parentId") Long parentId);

    int update(@Param("systemDeptDO") SystemDeptDO systemDeptDO);

    int delete(@Param("id") Long id);
}