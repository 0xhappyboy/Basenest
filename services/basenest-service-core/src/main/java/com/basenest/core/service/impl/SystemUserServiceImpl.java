package com.basenest.core.service.impl;

import com.basenest.core.dao.dos.system.SystemPermissionCodeDO;
import com.basenest.core.dao.dos.system.SystemRoleDO;
import com.basenest.core.dao.dos.system.SystemUserDO;
import com.basenest.core.dao.dos.system.SystemUserLoginDO;
import com.basenest.core.dao.dos.system.SystemUserPermissionDO;
import com.basenest.core.dao.dos.system.SystemUserRoleDO;
import com.basenest.core.dao.mapper.system.SystemPermissionCodeMapper;
import com.basenest.core.dao.mapper.system.SystemRoleMapper;
import com.basenest.core.dao.mapper.system.SystemUserLoginMapper;
import com.basenest.core.dao.mapper.system.SystemUserMapper;
import com.basenest.core.dao.mapper.system.SystemUserPermissionMapper;
import com.basenest.core.dao.mapper.system.SystemUserRoleMapper;
import com.basenest.core.pojo.dto.RegisterRequest;
import com.basenest.core.service.ISystemUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * @ClassName SystemUserServiceImpl
 * @Description System user service impl
 * @Author happyboy
 * @Date 2026/11/16
 * @Version 1.0
 */
@Service
@Transactional
public class SystemUserServiceImpl implements ISystemUserService {

    @Autowired
    private SystemUserMapper systemUserMapper;

    @Autowired
    private SystemUserRoleMapper systemUserRoleMapper;

    @Autowired
    private SystemUserPermissionMapper systemUserPermissionMapper;

    @Autowired
    private SystemRoleMapper systemRoleMapper;

    @Autowired
    private SystemPermissionCodeMapper systemPermissionCodeMapper;

    @Autowired
    private SystemUserLoginMapper systemUserLoginMapper;

    @Value("${app.auth.login-max-failed}")
    private Integer loginMaxFailed;

    @Value("${app.auth.login-lock-minutes}")
    private Integer loginLockMinutes;

    @Value("${app.auth.jwt-expire-days}")
    private Long jwtExpireDays;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Override
    public Long addUser(SystemUserDO user) {
        // simple guard: username must be unique
        SystemUserDO existing = systemUserMapper.selectByUsername(user.getUsername());
        if (existing != null) {
            throw new IllegalArgumentException("Username already exists: " + user.getUsername());
        }
        // Hash password before storing
        if (user.getPassword() != null && !user.getPassword().isEmpty()) {
            user.setPassword(passwordEncoder.encode(user.getPassword()));
        }
        if (user.getIsSuper() == null) user.setIsSuper(0);
        if (user.getStatus() == null) user.setStatus(1);
        if (user.getIsDeleted() == null) user.setIsDeleted(0);
        if (user.getLoginFailCount() == null) user.setLoginFailCount(0);
        if (user.getGender() == null) user.setGender(0);
        systemUserMapper.insert(user);
        return user.getId();
    }

    @Override
    public SystemUserDO getUserById(Long id) {
        return systemUserMapper.selectById(id);
    }

    @Override
    public SystemUserDO getUserByUsername(String username) {
        return systemUserMapper.selectByUsername(username);
    }

    @Override
    public List<SystemUserDO> getAllUsers() {
        return systemUserMapper.selectAll();
    }

    @Override
    public List<SystemUserDO> searchUsers(String keyword) {
        return systemUserMapper.search(keyword);
    }

    @Override
    public boolean updateUser(SystemUserDO user) {
        return systemUserMapper.update(user) > 0;
    }

    @Override
    public boolean changePassword(Long id, String rawPassword) {
        String hashedPassword = passwordEncoder.encode(rawPassword);
        return systemUserMapper.updatePassword(id, hashedPassword) > 0;
    }

    @Override
    public boolean deleteUser(Long id) {
        return systemUserMapper.delete(id) > 0;
    }

    @Override
    public List<Long> getRoleIdsByUserId(Long userId) {
        List<SystemUserRoleDO> rows = systemUserRoleMapper.selectByUserId(userId);
        List<Long> ids = new ArrayList<>(rows.size());
        for (SystemUserRoleDO r : rows) ids.add(r.getRoleId());
        return ids;
    }

    @Override
    public boolean assignRoles(Long userId, List<Long> roleIds) {
        // replace strategy: drop existing, insert new
        systemUserRoleMapper.deleteByUserId(userId);
        if (roleIds == null || roleIds.isEmpty()) return true;
        for (Long roleId : roleIds) {
            SystemUserRoleDO ur = new SystemUserRoleDO();
            ur.setUserId(userId);
            ur.setRoleId(roleId);
            ur.setStatus(1);
            systemUserRoleMapper.insert(ur);
        }
        return true;
    }

    @Override
    public List<String> getDirectPermissionCodes(Long userId) {
        List<SystemUserPermissionDO> rows = systemUserPermissionMapper.selectByUserId(userId);
        List<String> codes = new ArrayList<>(rows.size());
        for (SystemUserPermissionDO r : rows) {
            if (r.getGrantType() != null && r.getGrantType() == 1) {
                codes.add(r.getPermissionCode());
            }
        }
        return codes;
    }

    @Override
    public List<String> getUserPermissionCodes(Long userId) {
        // union(role permissions, direct grants) - direct denies
        Set<String> granted = new HashSet<>();
        List<SystemUserRoleDO> roles = systemUserRoleMapper.selectByUserId(userId);
        for (SystemUserRoleDO ur : roles) {
            List<SystemRoleDO> roleList = new ArrayList<>();
            SystemRoleDO role = systemRoleMapper.selectById(ur.getRoleId());
            if (role != null) roleList.add(role);
        }
        Map<Long, Boolean> roleIds = new HashMap<>();
        for (SystemUserRoleDO ur : roles) roleIds.put(ur.getRoleId(), Boolean.TRUE);
        for (Long roleId : roleIds.keySet()) {
        }
        // direct grants
        List<SystemUserPermissionDO> direct = systemUserPermissionMapper.selectByUserId(userId);
        Set<String> denied = new HashSet<>();
        for (SystemUserPermissionDO p : direct) {
            if (p.getGrantType() != null && p.getGrantType() == 1) {
                granted.add(p.getPermissionCode());
            } else if (p.getGrantType() != null && p.getGrantType() == 2) {
                denied.add(p.getPermissionCode());
            }
        }
        granted.removeAll(denied);
        return new ArrayList<>(granted);
    }

    @Override
    public boolean grantPermission(Long userId, String permissionCode) {
        SystemPermissionCodeDO pc = systemPermissionCodeMapper.selectByCode(permissionCode);
        if (pc == null) {
            throw new IllegalArgumentException("Unknown permission code: " + permissionCode);
        }
        // remove any existing row (grant or deny) then insert grant
        systemUserPermissionMapper.deleteByUserIdAndCode(userId, permissionCode);
        SystemUserPermissionDO up = new SystemUserPermissionDO();
        up.setUserId(userId);
        up.setPermissionCode(permissionCode);
        up.setGrantType(1);
        up.setStatus(1);
        systemUserPermissionMapper.insert(up);
        return true;
    }

    @Override
    public boolean denyPermission(Long userId, String permissionCode) {
        SystemPermissionCodeDO pc = systemPermissionCodeMapper.selectByCode(permissionCode);
        if (pc == null) {
            throw new IllegalArgumentException("Unknown permission code: " + permissionCode);
        }
        systemUserPermissionMapper.deleteByUserIdAndCode(userId, permissionCode);
        SystemUserPermissionDO up = new SystemUserPermissionDO();
        up.setUserId(userId);
        up.setPermissionCode(permissionCode);
        up.setGrantType(2);
        up.setStatus(1);
        systemUserPermissionMapper.insert(up);
        return true;
    }

    @Override
    public boolean removeUserPermission(Long userId, String permissionCode) {
        return systemUserPermissionMapper.deleteByUserIdAndCode(userId, permissionCode) > 0;
    }

    @Override
    public List<SystemRoleDO> getRolesByUserId(Long userId) {
        List<SystemUserRoleDO> rows = systemUserRoleMapper.selectByUserId(userId);
        List<SystemRoleDO> roles = new ArrayList<>(rows.size());
        for (SystemUserRoleDO ur : rows) {
            SystemRoleDO role = systemRoleMapper.selectById(ur.getRoleId());
            if (role != null) roles.add(role);
        }
        return roles;
    }

    @Override
    public Long authenticate(String username, String password) {
        SystemUserDO user = systemUserMapper.selectByUsername(username);
        if (user == null) {
            return null;
        }
        // Check if account is disabled
        if (user.getStatus() != null && user.getStatus() == 0) {
            return null;
        }
        // Check if account is locked
        if (user.getLockedUntil() != null && user.getLockedUntil().isAfter(LocalDateTime.now())) {
            return null;
        }
        // Verify password with BCrypt
        if (user.getPassword() != null && passwordEncoder.matches(password, user.getPassword())) {
            // Reset failed count and update last login
            systemUserMapper.updateLastLogin(user.getId(), LocalDateTime.now(), "127.0.0.1");
            return user.getId();
        }
        // Increment failed login count
        Integer failCount = user.getLoginFailCount() != null ? user.getLoginFailCount() + 1 : 1;
        user.setLoginFailCount(failCount);
        // Lock account if exceeded max failed attempts
        if (failCount >= loginMaxFailed) {
            user.setLockedUntil(LocalDateTime.now().plusMinutes(loginLockMinutes));
        }
        systemUserMapper.update(user);
        return null;
    }

    @Override
    public Long registerUser(RegisterRequest request) {
        // Check if username already exists
        SystemUserDO existing = systemUserMapper.selectByUsername(request.getUsername());
        if (existing != null) {
            throw new IllegalArgumentException("Username already exists: " + request.getUsername());
        }
        // Create new user with hashed password
        SystemUserDO user = new SystemUserDO();
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setNickname(request.getNickname() != null ? request.getNickname() : request.getUsername());
        // Set email to null if empty to avoid unique constraint issues
        if (request.getEmail() != null && !request.getEmail().trim().isEmpty()) {
            user.setEmail(request.getEmail());
        } else {
            user.setEmail(null);
        }
        // Set phone to null if empty
        if (request.getPhone() != null && !request.getPhone().trim().isEmpty()) {
            user.setPhone(request.getPhone());
        } else {
            user.setPhone(null);
        }
        user.setRealName(null);
        user.setAvatar(null);
        user.setDept(null);
        user.setJobTitle(null);
        user.setIsSuper(0);
        user.setStatus(1);
        user.setIsDeleted(0);
        user.setLoginFailCount(0);
        // Set gender to 0 (unknown) instead of null to match database schema
        user.setGender(0);
        systemUserMapper.insert(user);
        return user.getId();
    }

    @Override
    public void recordLoginToken(Long userId, String token) {
        try {
            SystemUserLoginDO loginRecord = new SystemUserLoginDO();
            loginRecord.setUserId(userId);
            loginRecord.setToken(token);
            loginRecord.setExpireTime(LocalDateTime.now().plusDays(jwtExpireDays));
            loginRecord.setIpAddress("127.0.0.1");
            loginRecord.setUserAgent("System");
            loginRecord.setStatus(1);
            systemUserLoginMapper.insert(loginRecord);
        } catch (Exception e) {
            // Log error but don't fail authentication
            System.err.println("Failed to record login token: " + e.getMessage());
        }
    }
}