package com.basenest.core.service;

import com.basenest.core.dao.dos.user.UserRoleRelationDO;

import java.util.List;

public interface IUserRoleRelationService {
    Long addRelation(UserRoleRelationDO relation);

    UserRoleRelationDO getRelationById(Long id);

    boolean updateRelation(UserRoleRelationDO relation);

    boolean deleteRelation(Long id);
}