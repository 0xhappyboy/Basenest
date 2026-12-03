package com.basenest.core.service.impl;

import com.basenest.core.dao.dos.system.SystemJobTitleDO;
import com.basenest.core.dao.mapper.system.SystemJobTitleMapper;
import com.basenest.core.service.ISystemJobTitleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * @ClassName SystemJobTitleServiceImpl
 * @Description System job title service impl
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
@Service
@Transactional
public class SystemJobTitleServiceImpl implements ISystemJobTitleService {

    @Autowired
    private SystemJobTitleMapper systemJobTitleMapper;

    @Override
    public Long addJobTitle(SystemJobTitleDO jobTitle) {
        SystemJobTitleDO existing = systemJobTitleMapper.selectByCode(jobTitle.getCode());
        if (existing != null) {
            throw new IllegalArgumentException("Job title code already exists: " + jobTitle.getCode());
        }
        if (jobTitle.getLevel() == null) jobTitle.setLevel(0);
        if (jobTitle.getStatus() == null) jobTitle.setStatus(1);
        if (jobTitle.getIsDeleted() == null) jobTitle.setIsDeleted(0);
        if (jobTitle.getSortOrder() == null) jobTitle.setSortOrder(0);
        systemJobTitleMapper.insert(jobTitle);
        return jobTitle.getId();
    }

    @Override
    public SystemJobTitleDO getJobTitleById(Long id) {
        return systemJobTitleMapper.selectById(id);
    }

    @Override
    public SystemJobTitleDO getJobTitleByCode(String code) {
        return systemJobTitleMapper.selectByCode(code);
    }

    @Override
    public List<SystemJobTitleDO> getAllJobTitles() {
        return systemJobTitleMapper.selectAll();
    }

    @Override
    public boolean updateJobTitle(SystemJobTitleDO jobTitle) {
        return systemJobTitleMapper.update(jobTitle) > 0;
    }

    @Override
    public boolean deleteJobTitle(Long id) {
        return systemJobTitleMapper.delete(id) > 0;
    }
}