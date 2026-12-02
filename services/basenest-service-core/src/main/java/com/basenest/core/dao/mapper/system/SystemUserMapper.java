package com.basenest.core.dao.mapper.system;

import com.basenest.core.dao.dos.system.SystemUserDO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;

/**
 * @ClassName SystemUserMapper
 * @Description System user mapper
 * @Author happyboy
 * @Date 2026/11/16
 * @Version 1.0
 */
@Mapper
public interface SystemUserMapper {

    int insert(@Param("systemUserDO") SystemUserDO systemUserDO);

    SystemUserDO selectById(@Param("id") Long id);

    SystemUserDO selectByUsername(@Param("username") String username);

    List<SystemUserDO> selectAll();

    List<SystemUserDO> search(@Param("keyword") String keyword);

    int update(@Param("systemUserDO") SystemUserDO systemUserDO);

    int updatePassword(@Param("id") Long id, @Param("password") String password);

    int updateLastLogin(@Param("id") Long id, @Param("time") LocalDateTime time, @Param("ip") String ip);

    int delete(@Param("id") Long id);
}