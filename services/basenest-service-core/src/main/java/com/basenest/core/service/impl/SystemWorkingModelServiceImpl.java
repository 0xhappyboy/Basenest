package com.basenest.core.service.impl;

import com.basenest.core.dao.dos.system.SystemWorkingModelDO;
import com.basenest.core.dao.mapper.system.SystemWorkingModelMapper;
import com.basenest.core.service.ISystemWorkingModelService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * @ClassName SystemWorkingModelServiceImpl
 * @Description Working model service impl
 * @Author happyboy
 * @Date 2026/12/6
 * @Version 1.0
 */
@Service
@Transactional
public class SystemWorkingModelServiceImpl implements ISystemWorkingModelService {

    @Autowired
    private SystemWorkingModelMapper systemWorkingModelMapper;

    @Override
    public Long addWorkingModel(SystemWorkingModelDO workingModel) {
        systemWorkingModelMapper.insert(workingModel);
        return workingModel.getId();
    }

    @Override
    public SystemWorkingModelDO getWorkingModelById(Long id) {
        return systemWorkingModelMapper.selectById(id);
    }

    @Override
    public SystemWorkingModelDO getWorkingModelByVendorAndModel(Long vendorId, Long modelId) {
        return systemWorkingModelMapper.selectByVendorAndModel(vendorId, modelId);
    }

    @Override
    public List<SystemWorkingModelDO> getAllWorkingModels() {
        return systemWorkingModelMapper.selectAll();
    }

    @Override
    public List<SystemWorkingModelDO> getWorkingModelsByVendorId(Long vendorId) {
        return systemWorkingModelMapper.selectByVendorId(vendorId);
    }

    @Override
    public List<SystemWorkingModelDO> getWorkingModelsByStatus(Integer status) {
        return systemWorkingModelMapper.selectByStatus(status);
    }

    @Override
    public boolean updateWorkingModel(SystemWorkingModelDO workingModel) {
        return systemWorkingModelMapper.update(workingModel) > 0;
    }

    @Override
    public boolean deleteWorkingModel(Long id) {
        return systemWorkingModelMapper.deletePhysical(id) > 0;
    }
}