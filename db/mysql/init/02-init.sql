CREATE DATABASE IF NOT EXISTS `basenest-system` DEFAULT CHARACTER
SET
    utf8mb4 DEFAULT COLLATE utf8mb4_general_ci;

USE `basenest-system`;

-- ============================================================
-- System management database
-- ============================================================
-- ============================================================
-- System user table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_user` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `username` VARCHAR(64) NOT NULL COMMENT 'Login account',
        `password` VARCHAR(255) NOT NULL COMMENT 'Password (bcrypt hash)',
        `nickname` VARCHAR(64) DEFAULT NULL COMMENT 'Nickname',
        `nickname_en` VARCHAR(64) DEFAULT NULL COMMENT 'Nickname (English)',
        `real_name` VARCHAR(64) DEFAULT NULL COMMENT 'Real name',
        `email` VARCHAR(128) DEFAULT NULL COMMENT 'Email',
        `phone` VARCHAR(20) DEFAULT NULL COMMENT 'Phone number',
        `avatar` VARCHAR(512) DEFAULT NULL COMMENT 'Avatar URL',
        `gender` TINYINT NOT NULL DEFAULT 0 COMMENT 'Gender: 0-unknown 1-male 2-female 3-other',
        `dept` VARCHAR(64) DEFAULT NULL COMMENT 'Department',
        `job_title` VARCHAR(64) DEFAULT NULL COMMENT 'Job title',
        -- ----- Login & security -----
        `last_login_time` DATETIME DEFAULT NULL COMMENT 'Last login time',
        `last_login_ip` VARCHAR(64) DEFAULT NULL COMMENT 'Last login IP',
        `login_fail_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Consecutive login failure count',
        `locked_until` DATETIME DEFAULT NULL COMMENT 'Lock expiry time, NULL = not locked',
        -- ----- Status & audit -----
        `is_super` TINYINT NOT NULL DEFAULT 0 COMMENT 'Is super admin: 0-no 1-yes',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-disabled 1-enabled',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete: 0-no 1-yes',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_username` (`username`),
        KEY `idx_email` (`email`),
        KEY `idx_phone` (`phone`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`),
        KEY `idx_is_super` (`is_super`),
        KEY `idx_create_time` (`create_time`),
        KEY `idx_last_login_time` (`last_login_time`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'System user table (B-side accounts)';

-- ============================================================
-- System role table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_role` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `name` VARCHAR(64) NOT NULL COMMENT 'Role name',
        `name_en` VARCHAR(64) DEFAULT NULL COMMENT 'Role name (English)',
        `code` VARCHAR(64) NOT NULL COMMENT 'Role code, e.g. SUPER_ADMIN / ADMIN / USER',
        `description` VARCHAR(255) DEFAULT NULL COMMENT 'Role description',
        `description_en` VARCHAR(255) DEFAULT NULL COMMENT 'Role description (English)',
        `data_scope` TINYINT NOT NULL DEFAULT 1 COMMENT 'Data scope: 1-all 2-dept 3-self 4-custom',
        `is_system` TINYINT NOT NULL DEFAULT 0 COMMENT 'Is system built-in: 0-no 1-yes (built-in cannot be deleted)',
        `sort_order` INT NOT NULL DEFAULT 0 COMMENT 'Display sort order',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-disabled 1-enabled',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete: 0-no 1-yes',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_code` (`code`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`),
        KEY `idx_is_system` (`is_system`),
        KEY `idx_sort_order` (`sort_order`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'System role table';

-- ============================================================
-- System permission code enum table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_permission_code` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `code` VARCHAR(128) NOT NULL COMMENT 'Unique permission code, e.g. system:user:list',
        `name` VARCHAR(64) NOT NULL COMMENT 'Permission name',
        `name_en` VARCHAR(64) DEFAULT NULL COMMENT 'Permission name (English)',
        `module` VARCHAR(64) NOT NULL COMMENT 'Module group, e.g. system / app / tenant',
        `type` VARCHAR(16) NOT NULL DEFAULT 'api' COMMENT 'Type: menu / button / api / data',
        `description` VARCHAR(255) DEFAULT NULL COMMENT 'Permission description',
        `description_en` VARCHAR(255) DEFAULT NULL COMMENT 'Permission description (English)',
        `sort_order` INT NOT NULL DEFAULT 0 COMMENT 'Display sort order',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-disabled 1-enabled',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete: 0-no 1-yes',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_code` (`code`),
        KEY `idx_module` (`module`),
        KEY `idx_type` (`type`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`),
        KEY `idx_sort_order` (`sort_order`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'System permission code enum table (single source of truth)';

-- ============================================================
-- System user-role relation table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_user_role` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `user_id` BIGINT UNSIGNED NOT NULL COMMENT 'System user id (t_sys_user.id)',
        `role_id` BIGINT UNSIGNED NOT NULL COMMENT 'System role id (t_sys_role.id)',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-disabled 1-enabled',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_user_role` (`user_id`, `role_id`),
        KEY `idx_role_id` (`role_id`),
        KEY `idx_user_status` (`user_id`, `status`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'System user-role relation table';

-- ============================================================
-- System role-permission relation table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_role_permissions` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `role_id` BIGINT UNSIGNED NOT NULL COMMENT 'System role id (t_sys_role.id)',
        `permission_code` VARCHAR(128) NOT NULL COMMENT 'Permission code (t_sys_permission_code.code)',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-disabled 1-enabled',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_role_permission` (`role_id`, `permission_code`),
        KEY `idx_permission_code` (`permission_code`),
        KEY `idx_role_status` (`role_id`, `status`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'System role-permission relation table';

-- ============================================================
-- Menu table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_menu` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `parent_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Parent menu id, 0 = root (level 1)',
        `level` TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT 'Menu level: 1 / 2 / 3 (max 3)',
        `name` VARCHAR(64) NOT NULL COMMENT 'Display name',
        `name_en` VARCHAR(64) DEFAULT NULL COMMENT 'Display name (English)',
        `code` VARCHAR(128) NOT NULL COMMENT 'Unique menu code, e.g. system:user:list',
        `icon` VARCHAR(128) DEFAULT NULL COMMENT 'Menu icon',
        `permission` VARCHAR(128) DEFAULT NULL COMMENT 'Required permission code (t_sys_permission_code.code)',
        `sort_order` INT NOT NULL DEFAULT 0 COMMENT 'Display sort order',
        `visible` TINYINT NOT NULL DEFAULT 1 COMMENT 'Visible in menu: 0-hidden 1-visible',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-disabled 1-enabled',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete: 0-no 1-yes',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_code` (`code`),
        KEY `idx_parent_id` (`parent_id`),
        KEY `idx_level` (`level`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`),
        KEY `idx_sort_order` (`sort_order`),
        CONSTRAINT `chk_menu_level` CHECK (`level` BETWEEN 1 AND 3),
        CONSTRAINT `chk_menu_parent_level` CHECK (
            (
                `level` = 1
                AND `parent_id` = 0
            )
            OR (
                `level` > 1
                AND `parent_id` > 0
            )
        )
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'Manager menu table (max 3 levels)';

-- ============================================================
-- Currency exchange rate table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_currency_exchange_rate` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `currency_code` VARCHAR(8) NOT NULL COMMENT 'ISO 4217 currency code, e.g. USD / CNY / EUR',
        `currency_name` VARCHAR(64) NOT NULL COMMENT 'Currency display name',
        `currency_name_en` VARCHAR(64) DEFAULT NULL COMMENT 'Currency display name (English)',
        `symbol` VARCHAR(8) DEFAULT NULL COMMENT 'Currency symbol, e.g. $ / ¥ / €',
        `credit_per_unit` DECIMAL(16, 8) NOT NULL DEFAULT 1.00000000 COMMENT 'Credits per 1 unit of this currency',
        `effective_from` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Effective start time',
        `effective_to` DATETIME DEFAULT NULL COMMENT 'Effective end time, NULL = currently active',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-disabled 1-enabled',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete: 0-no 1-yes',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_currency_active` (`currency_code`, `effective_from`),
        KEY `idx_currency_code` (`currency_code`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'Fiat currency to credit exchange rate table (adjustable)';

-- ============================================================
-- Initialization data
-- ============================================================
-- ------------------------------------------------------------
-- Default super admin user
-- Password: Admin@123 (bcrypt hash generated by BCryptPasswordEncoder)
-- ------------------------------------------------------------
INSERT INTO
    `t_sys_user` (`id`, `username`, `password`, `nickname`, `nickname_en`, `real_name`, `email`, `is_super`, `status`, `is_deleted`)
VALUES
    (1, 'admin', '$2a$10$TotG3xHI4b9K3Ql0SZCcPuu47DPvDZjYj3q3WI35VnWEepo96AJZe', '管理员', 'Admin', 'Administrator', 'admin@basenest.local', 1, 1, 0) ON DUPLICATE KEY
UPDATE `nickname` =
VALUES
    (`nickname`);

-- ------------------------------------------------------------
-- System built-in roles
-- SUPER_ADMIN : super administrator (full control)
-- ADMIN       : administrator (manage operations, no destructive ops)
-- USER        : normal user (read-only / basic access)
-- ------------------------------------------------------------
INSERT INTO
    `t_sys_role` (`id`, `name`, `name_en`, `code`, `description`, `description_en`, `data_scope`, `is_system`, `sort_order`, `status`, `is_deleted`)
VALUES
    (1, '超级管理员', 'Super Admin', 'SUPER_ADMIN', '拥有完全控制权的超级管理员', 'Super administrator with full control', 1, 1, 1, 1, 0),
    (2, '管理员', 'Admin', 'ADMIN', '日常运营管理员，无破坏性操作权限', 'Administrator for daily operations, no destructive ops', 2, 1, 2, 1, 0),
    (3, '普通用户', 'User', 'USER', '只读访问的普通用户', 'Normal user with read-only access', 3, 1, 3, 1, 0) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);

-- ------------------------------------------------------------
-- Bind super admin user to super admin role
-- ------------------------------------------------------------
INSERT INTO
    `t_sys_user_role` (`user_id`, `role_id`, `status`)
VALUES
    (1, 1, 1) ON DUPLICATE KEY
UPDATE `status` =
VALUES
    (`status`);

-- ------------------------------------------------------------
-- Permission code enum (system module)
-- ------------------------------------------------------------
INSERT INTO
    `t_sys_permission_code` (`id`, `code`, `name`, `name_en`, `module`, `type`, `description`, `description_en`, `sort_order`, `status`, `is_deleted`)
VALUES
    (1, 'system', '系统管理', 'System', 'system', 'menu', '系统管理模块', 'System management module', 1, 1, 0),
    (2, 'system:user', '用户管理', 'User', 'system', 'menu', '用户管理模块', 'User management module', 1, 1, 0),
    (3, 'system:user:list', '用户列表', 'User List', 'system', 'api', '查询用户列表', 'Query user list', 1, 1, 0),
    (4, 'system:user:create', '创建用户', 'User Create', 'system', 'api', '创建新用户', 'Create user', 2, 1, 0),
    (5, 'system:user:update', '更新用户', 'User Update', 'system', 'api', '更新用户信息', 'Update user', 3, 1, 0),
    (6, 'system:user:delete', '删除用户', 'User Delete', 'system', 'api', '删除用户', 'Delete user', 4, 1, 0),
    (7, 'system:role', '角色管理', 'Role', 'system', 'menu', '角色管理模块', 'Role management module', 2, 1, 0),
    (8, 'system:role:list', '角色列表', 'Role List', 'system', 'api', '查询角色列表', 'Query role list', 1, 1, 0),
    (9, 'system:role:create', '创建角色', 'Role Create', 'system', 'api', '创建新角色', 'Create role', 2, 1, 0),
    (10, 'system:role:update', '更新角色', 'Role Update', 'system', 'api', '更新角色信息', 'Update role', 3, 1, 0),
    (11, 'system:role:delete', '删除角色', 'Role Delete', 'system', 'api', '删除角色', 'Delete role', 4, 1, 0),
    (12, 'system:permission', '权限管理', 'Permission', 'system', 'menu', '权限管理模块', 'Permission management module', 3, 1, 0),
    (13, 'system:permission:list', '权限列表', 'Permission List', 'system', 'api', '查询权限列表', 'Query permission list', 1, 1, 0),
    (14, 'system:permission:create', '创建权限', 'Permission Create', 'system', 'api', '创建新权限', 'Create permission', 2, 1, 0),
    (15, 'system:permission:update', '更新权限', 'Permission Update', 'system', 'api', '更新权限信息', 'Update permission', 3, 1, 0),
    (16, 'system:permission:delete', '删除权限', 'Permission Delete', 'system', 'api', '删除权限', 'Delete permission', 4, 1, 0),
    (17, 'system:menu', '菜单管理', 'Menu', 'system', 'menu', '菜单管理模块', 'Menu management module', 4, 1, 0),
    (18, 'system:menu:list', '菜单列表', 'Menu List', 'system', 'api', '查询菜单列表', 'Query menu list', 1, 1, 0),
    (19, 'system:menu:create', '创建菜单', 'Menu Create', 'system', 'api', '创建新菜单', 'Create menu', 2, 1, 0),
    (20, 'system:menu:update', '更新菜单', 'Menu Update', 'system', 'api', '更新菜单信息', 'Update menu', 3, 1, 0),
    (21, 'system:menu:delete', '删除菜单', 'Menu Delete', 'system', 'api', '删除菜单', 'Delete menu', 4, 1, 0),
    (22, 'system:model', '模型管理', 'Model Management', 'system', 'menu', '模型和供应商管理', 'Model and vendor management', 5, 1, 0),
    (23, 'system:model:list', '模型列表', 'Model List', 'system', 'api', '查询模型列表', 'Query model list', 1, 1, 0),
    (24, 'system:model:create', '创建模型', 'Model Create', 'system', 'api', '创建新模型', 'Create model', 2, 1, 0),
    (25, 'system:model:update', '更新模型', 'Model Update', 'system', 'api', '更新模型信息', 'Update model', 3, 1, 0),
    (26, 'system:model:delete', '删除模型', 'Model Delete', 'system', 'api', '删除模型', 'Delete model', 4, 1, 0),
    (27, 'system:billing', '计费管理', 'Billing Management', 'system', 'menu', '计费和汇率管理', 'Billing and exchange rate management', 6, 1, 0),
    (28, 'system:billing:list', '计费列表', 'Billing List', 'system', 'api', '查询计费列表', 'Query billing list', 1, 1, 0),
    (29, 'system:billing:update', '更新计费', 'Billing Update', 'system', 'api', '更新计费和费率', 'Update billing and rates', 2, 1, 0) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);

-- ------------------------------------------------------------
-- Role-permission bindings
-- SUPER_ADMIN: all permission codes
-- ADMIN      : all except delete permissions
-- USER       : list / query only
-- ------------------------------------------------------------
INSERT INTO
    `t_sys_role_permissions` (`role_id`, `permission_code`, `status`)
VALUES
    -- SUPER_ADMIN: all
    (1, 'system', 1),
    (1, 'system:user', 1),
    (1, 'system:user:list', 1),
    (1, 'system:user:create', 1),
    (1, 'system:user:update', 1),
    (1, 'system:user:delete', 1),
    (1, 'system:role', 1),
    (1, 'system:role:list', 1),
    (1, 'system:role:create', 1),
    (1, 'system:role:update', 1),
    (1, 'system:role:delete', 1),
    (1, 'system:permission', 1),
    (1, 'system:permission:list', 1),
    (1, 'system:permission:create', 1),
    (1, 'system:permission:update', 1),
    (1, 'system:permission:delete', 1),
    (1, 'system:menu', 1),
    (1, 'system:menu:list', 1),
    (1, 'system:menu:create', 1),
    (1, 'system:menu:update', 1),
    (1, 'system:menu:delete', 1),
    (1, 'system:model', 1),
    (1, 'system:model:list', 1),
    (1, 'system:model:create', 1),
    (1, 'system:model:update', 1),
    (1, 'system:model:delete', 1),
    (1, 'system:billing', 1),
    (1, 'system:billing:list', 1),
    (1, 'system:billing:update', 1),
    -- ADMIN: all except delete
    (2, 'system', 1),
    (2, 'system:user', 1),
    (2, 'system:user:list', 1),
    (2, 'system:user:create', 1),
    (2, 'system:user:update', 1),
    (2, 'system:role', 1),
    (2, 'system:role:list', 1),
    (2, 'system:role:create', 1),
    (2, 'system:role:update', 1),
    (2, 'system:permission', 1),
    (2, 'system:permission:list', 1),
    (2, 'system:permission:create', 1),
    (2, 'system:permission:update', 1),
    (2, 'system:menu', 1),
    (2, 'system:menu:list', 1),
    (2, 'system:menu:create', 1),
    (2, 'system:menu:update', 1),
    (2, 'system:model', 1),
    (2, 'system:model:list', 1),
    (2, 'system:model:create', 1),
    (2, 'system:model:update', 1),
    (2, 'system:billing', 1),
    (2, 'system:billing:list', 1),
    (2, 'system:billing:update', 1),
    -- USER: list only
    (3, 'system', 1),
    (3, 'system:user', 1),
    (3, 'system:user:list', 1),
    (3, 'system:role', 1),
    (3, 'system:role:list', 1),
    (3, 'system:permission', 1),
    (3, 'system:permission:list', 1),
    (3, 'system:menu', 1),
    (3, 'system:menu:list', 1),
    (3, 'system:model', 1),
    (3, 'system:model:list', 1),
    (3, 'system:billing', 1),
    (3, 'system:billing:list', 1) ON DUPLICATE KEY
UPDATE `status` =
VALUES
    (`status`);

-- ------------------------------------------------------------
-- Built-in menus (system module, max 3 levels)
-- Path and component are not stored; frontend maps code -> page.
-- ------------------------------------------------------------
INSERT INTO
    `t_sys_menu` (`id`, `parent_id`, `level`, `name`, `name_en`, `code`, `icon`, `permission`, `sort_order`, `visible`, `status`, `is_deleted`)
VALUES
    (1, 0, 1, '系统管理', 'System', 'system', 'SettingOutlined', NULL, 1, 1, 1, 0),
    (2, 1, 2, '用户管理', 'User', 'system:user:list', 'UserOutlined', 'system:user:list', 1, 1, 1, 0),
    (3, 1, 2, '角色管理', 'Role', 'system:role:list', 'TeamOutlined', 'system:role:list', 2, 1, 1, 0),
    (4, 1, 2, '权限管理', 'Permission', 'system:permission:list', 'SafetyOutlined', 'system:permission:list', 3, 1, 1, 0),
    (5, 1, 2, '菜单管理', 'Menu', 'system:menu:list', 'MenuOutlined', 'system:menu:list', 4, 1, 1, 0),
    (6, 1, 2, '模型管理', 'Model', 'system:model:list', 'AppstoreOutlined', 'system:model:list', 5, 1, 1, 0),
    (7, 1, 2, '计费管理', 'Billing', 'system:billing:list', 'DollarOutlined', 'system:billing:list', 6, 1, 1, 0) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);