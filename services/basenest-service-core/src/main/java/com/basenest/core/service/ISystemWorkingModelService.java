package com.basenest.core.service;

import com.basenest.core.dao.dos.system.SystemWorkingModelDO;

import java.util.List;

public interface ISystemWorkingModelService {

    Long addWorkingModel(SystemWorkingModelDO workingModel);

    SystemWorkingModelDO getWorkingModelById(Long id);

    SystemWorkingModelDO getWorkingModelByVendorAndModel(Long vendorId, Long modelId);

    List<SystemWorkingModelDO> getAllWorkingModels();

    List<SystemWorkingModelDO> getWorkingModelsByVendorId(Long vendorId);

    List<SystemWorkingModelDO> getWorkingModelsByStatus(Integer status);

    boolean updateWorkingModel(SystemWorkingModelDO workingModel);

    boolean deleteWorkingModel(Long id);
}