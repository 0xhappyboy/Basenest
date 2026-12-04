package com.basenest.core.service;

import com.basenest.core.dao.dos.user.UserMemberDO;

import java.util.List;

public interface IUserMemberService {
    Long addMember(UserMemberDO userMember);

    UserMemberDO getMemberById(Long id);

    UserMemberDO getMemberByUserId(Long userId);

    List<UserMemberDO> getAllMembers();

    boolean updateMember(UserMemberDO userMember);

    boolean deleteMember(Long id);
}