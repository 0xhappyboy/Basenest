package com.basenest.core.dao.mapper.system;

import com.basenest.core.dao.dos.system.SystemOperationLogDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * @ClassName SystemOperationLogMapper
 * @Description System operation log mapper
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@Mapper
public interface SystemOperationLogMapper {
    int insert(@Param("systemOperationLogDO") SystemOperationLogDO systemOperationLogDO);

    SystemOperationLogDO selectById(@Param("id") Long id);

    List<SystemOperationLogDO> selectAll();

    List<SystemOperationLogDO> selectByUserId(@Param("userId") Long userId);

    List<SystemOperationLogDO> selectByModule(@Param("module") String module);

    int delete(@Param("id") Long id);
}