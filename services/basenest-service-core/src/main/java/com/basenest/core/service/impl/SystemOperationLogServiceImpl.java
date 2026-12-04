package com.basenest.core.service.impl;

import com.basenest.core.dao.dos.system.SystemOperationLogDO;
import com.basenest.core.dao.mapper.system.SystemOperationLogMapper;
import com.basenest.core.service.ISystemOperationLogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * @ClassName SystemOperationLogServiceImpl
 * @Description System operation log service impl
 * @Author happyboy
 * @Date 2026/12/4
 * @Version 1.0
 */
@Service
@Transactional
public class SystemOperationLogServiceImpl implements ISystemOperationLogService {

    @Autowired
    private SystemOperationLogMapper systemOperationLogMapper;

    @Override
    public Long addLog(SystemOperationLogDO systemOperationLogDO) {
        systemOperationLogMapper.insert(systemOperationLogDO);
        return systemOperationLogDO.getId();
    }

    @Override
    public SystemOperationLogDO getLogById(Long id) {
        return systemOperationLogMapper.selectById(id);
    }

    @Override
    public List<SystemOperationLogDO> getAllLogs() {
        return systemOperationLogMapper.selectAll();
    }

    @Override
    public List<SystemOperationLogDO> getLogsByUserId(Long userId) {
        return systemOperationLogMapper.selectByUserId(userId);
    }

    @Override
    public List<SystemOperationLogDO> getLogsByModule(String module) {
        return systemOperationLogMapper.selectByModule(module);
    }

    @Override
    public boolean deleteLog(Long id) {
        return systemOperationLogMapper.delete(id) > 0;
    }
}