package com.basenest.core.service;

import com.basenest.core.dao.dos.user.UserLlmIntegralDO;

import java.util.List;

public interface IUserLlmIntegralService {
    Long addIntegral(UserLlmIntegralDO integral);

    UserLlmIntegralDO getIntegralById(Long id);

    UserLlmIntegralDO getIntegralByUserId(Long userId);

    List<UserLlmIntegralDO> getAllIntegrals();

    boolean updateIntegral(UserLlmIntegralDO integral);

    boolean deleteIntegral(Long id);
}