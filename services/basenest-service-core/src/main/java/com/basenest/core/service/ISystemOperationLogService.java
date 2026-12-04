package com.basenest.core.service;

import com.basenest.core.dao.dos.system.SystemOperationLogDO;

import java.util.List;

public interface ISystemOperationLogService {
    Long addLog(SystemOperationLogDO systemOperationLogDO);

    SystemOperationLogDO getLogById(Long id);

    List<SystemOperationLogDO> getAllLogs();

    List<SystemOperationLogDO> getLogsByUserId(Long userId);

    List<SystemOperationLogDO> getLogsByModule(String module);

    boolean deleteLog(Long id);
}