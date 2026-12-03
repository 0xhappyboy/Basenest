package com.basenest.core.service;

import com.basenest.core.dao.dos.system.SystemJobTitleDO;

import java.util.List;

/**
 * @ClassName ISystemJobTitleService
 * @Description System job title service
 * @Author happyboy
 * @Date 2026/12/3
 * @Version 1.0
 */
public interface ISystemJobTitleService {
    Long addJobTitle(SystemJobTitleDO jobTitle);

    SystemJobTitleDO getJobTitleById(Long id);

    SystemJobTitleDO getJobTitleByCode(String code);

    List<SystemJobTitleDO> getAllJobTitles();

    boolean updateJobTitle(SystemJobTitleDO jobTitle);

    boolean deleteJobTitle(Long id);
}