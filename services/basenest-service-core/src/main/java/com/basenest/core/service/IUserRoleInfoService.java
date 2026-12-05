package com.basenest.core.service;

import com.basenest.core.dao.dos.user.UserRoleInfoDO;

import java.util.List;

/**
 * @ClassName IUserRoleInfoService
 * @Description User role info service
 * @Author happyboy
 * @Date 2026/11/11
 * @Version 1.0
 */
public interface IUserRoleInfoService {
    Long addRole(UserRoleInfoDO role);

    UserRoleInfoDO getRoleById(Long id);

    UserRoleInfoDO getRoleByCode(String code);

    List<UserRoleInfoDO> getAllRoles();

    boolean updateRole(UserRoleInfoDO role);

    boolean deleteRole(Long id);
}