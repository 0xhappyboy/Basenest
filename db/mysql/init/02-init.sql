CREATE DATABASE IF NOT EXISTS `basenest-system` DEFAULT CHARACTER
SET
    utf8mb4 DEFAULT COLLATE utf8mb4_general_ci;

USE `basenest-system`;

-- ============================================================
-- System user table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_user` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `username` VARCHAR(64) NOT NULL COMMENT 'Login account',
        `password` VARCHAR(255) NOT NULL COMMENT 'Password',
        `nickname` VARCHAR(64) DEFAULT NULL COMMENT 'Nickname',
        `nickname_en` VARCHAR(64) DEFAULT NULL COMMENT 'Nickname (English)',
        `real_name` VARCHAR(64) DEFAULT NULL COMMENT 'Real name',
        `email` VARCHAR(128) DEFAULT NULL COMMENT 'Email',
        `phone` VARCHAR(20) DEFAULT NULL COMMENT 'Phone number',
        `avatar` VARCHAR(512) DEFAULT NULL COMMENT 'Avatar URL',
        `gender` TINYINT NOT NULL DEFAULT 0 COMMENT 'Gender',
        `dept` VARCHAR(64) DEFAULT NULL COMMENT 'Department',
        `job_title` VARCHAR(64) DEFAULT NULL COMMENT 'Job title',
        `last_login_time` DATETIME DEFAULT NULL COMMENT 'Last login time',
        `last_login_ip` VARCHAR(64) DEFAULT NULL COMMENT 'Last login IP',
        `login_fail_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Login fail count',
        `locked_until` DATETIME DEFAULT NULL COMMENT 'Lock expiry time',
        `is_super` TINYINT NOT NULL DEFAULT 0 COMMENT 'Is super admin',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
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
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'System user table';

-- ============================================================
-- System user login token table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_user_login` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `user_id` BIGINT UNSIGNED NOT NULL COMMENT 'System user id',
        `token` VARCHAR(512) NOT NULL COMMENT 'Login token',
        `expire_time` DATETIME NOT NULL COMMENT 'Token expire time',
        `ip_address` VARCHAR(64) DEFAULT NULL COMMENT 'Login IP',
        `user_agent` VARCHAR(512) DEFAULT NULL COMMENT 'User agent',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 1-active 0-expired',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        KEY `idx_user_id` (`user_id`),
        KEY `idx_token` (`token`),
        KEY `idx_expire_time` (`expire_time`),
        KEY `idx_status` (`status`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'System user login token table';

-- ============================================================
-- Department table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_dept` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `parent_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Parent dept id, 0 = root',
        `name` VARCHAR(64) NOT NULL COMMENT 'Department name',
        `name_en` VARCHAR(64) DEFAULT NULL COMMENT 'Department name (English)',
        `code` VARCHAR(64) NOT NULL COMMENT 'Department code',
        `leader` VARCHAR(64) DEFAULT NULL COMMENT 'Department leader',
        `phone` VARCHAR(20) DEFAULT NULL COMMENT 'Contact phone',
        `email` VARCHAR(128) DEFAULT NULL COMMENT 'Contact email',
        `sort_order` INT NOT NULL DEFAULT 0 COMMENT 'Display sort order',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_code` (`code`),
        KEY `idx_parent_id` (`parent_id`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'Department table';

-- ============================================================
-- Job title table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_job_title` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `name` VARCHAR(64) NOT NULL COMMENT 'Job title name',
        `name_en` VARCHAR(64) DEFAULT NULL COMMENT 'Job title name (English)',
        `code` VARCHAR(64) NOT NULL COMMENT 'Job title code',
        `level` INT NOT NULL DEFAULT 0 COMMENT 'Job level',
        `description` VARCHAR(255) DEFAULT NULL COMMENT 'Description',
        `description_en` VARCHAR(255) DEFAULT NULL COMMENT 'Description (English)',
        `sort_order` INT NOT NULL DEFAULT 0 COMMENT 'Display sort order',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_code` (`code`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'Job title table';

-- ============================================================
-- System role table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_role` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `name` VARCHAR(64) NOT NULL COMMENT 'Role name',
        `name_en` VARCHAR(64) DEFAULT NULL COMMENT 'Role name (English)',
        `code` VARCHAR(64) NOT NULL COMMENT 'Role code',
        `description` VARCHAR(255) DEFAULT NULL COMMENT 'Role description',
        `description_en` VARCHAR(255) DEFAULT NULL COMMENT 'Role description (English)',
        `data_scope` TINYINT NOT NULL DEFAULT 1 COMMENT 'Data scope',
        `is_system` TINYINT NOT NULL DEFAULT 0 COMMENT 'Is system built-in',
        `sort_order` INT NOT NULL DEFAULT 0 COMMENT 'Display sort order',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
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
-- System permission code table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_permission_code` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `code` VARCHAR(128) NOT NULL COMMENT 'Permission code',
        `name` VARCHAR(64) NOT NULL COMMENT 'Permission name',
        `name_en` VARCHAR(64) DEFAULT NULL COMMENT 'Permission name (English)',
        `module` VARCHAR(64) NOT NULL COMMENT 'Module group',
        `type` VARCHAR(16) NOT NULL DEFAULT 'api' COMMENT 'Type',
        `description` VARCHAR(255) DEFAULT NULL COMMENT 'Description',
        `description_en` VARCHAR(255) DEFAULT NULL COMMENT 'Description (English)',
        `sort_order` INT NOT NULL DEFAULT 0 COMMENT 'Display sort order',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_code` (`code`),
        KEY `idx_module` (`module`),
        KEY `idx_type` (`type`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`),
        KEY `idx_sort_order` (`sort_order`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'System permission code';

-- ============================================================
-- System user-role relation table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_user_role` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `user_id` BIGINT UNSIGNED NOT NULL COMMENT 'User id',
        `role_id` BIGINT UNSIGNED NOT NULL COMMENT 'Role id',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_user_role` (`user_id`, `role_id`),
        KEY `idx_role_id` (`role_id`),
        KEY `idx_user_status` (`user_id`, `status`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'System user-role relation';

-- ============================================================
-- System role-permission relation table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_role_permissions` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `role_id` BIGINT UNSIGNED NOT NULL COMMENT 'Role id',
        `permission_code` VARCHAR(128) NOT NULL COMMENT 'Permission code',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_role_permission` (`role_id`, `permission_code`),
        KEY `idx_permission_code` (`permission_code`),
        KEY `idx_role_status` (`role_id`, `status`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'System role-permission relation';

-- ============================================================
-- Menu table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_menu` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `parent_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Parent menu id',
        `level` TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT 'Menu level',
        `name` VARCHAR(64) NOT NULL COMMENT 'Display name',
        `name_en` VARCHAR(64) DEFAULT NULL COMMENT 'Display name (English)',
        `code` VARCHAR(128) NOT NULL COMMENT 'Menu code',
        `icon` VARCHAR(128) DEFAULT NULL COMMENT 'Menu icon',
        `permission` VARCHAR(128) DEFAULT NULL COMMENT 'Required permission code',
        `sort_order` INT NOT NULL DEFAULT 0 COMMENT 'Display sort order',
        `visible` TINYINT NOT NULL DEFAULT 1 COMMENT 'Visible in menu',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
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
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'Menu table';

-- ============================================================
-- Currency exchange rate table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_currency_exchange_rate` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `currency_code` VARCHAR(8) NOT NULL COMMENT 'Currency code',
        `currency_name` VARCHAR(64) NOT NULL COMMENT 'Currency name',
        `currency_name_en` VARCHAR(64) DEFAULT NULL COMMENT 'Currency name (English)',
        `symbol` VARCHAR(8) DEFAULT NULL COMMENT 'Currency symbol',
        `credit_per_unit` DECIMAL(16, 8) NOT NULL DEFAULT 1.00000000 COMMENT 'Credits per unit',
        `effective_from` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Effective from',
        `effective_to` DATETIME DEFAULT NULL COMMENT 'Effective to',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_currency_active` (`currency_code`, `effective_from`),
        KEY `idx_currency_code` (`currency_code`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'Currency exchange rate';

-- ============================================================
-- Initialization data
-- ============================================================
INSERT INTO
    `t_sys_user` (`id`, `username`, `password`, `nickname`, `nickname_en`, `real_name`, `email`, `is_super`, `status`, `is_deleted`)
VALUES
    (1, 'admin', '$2a$10$TotG3xHI4b9K3Ql0SZCcPuu47DPvDZjYj3q3WI35VnWEepo96AJZe', '管理员', 'Admin', 'Administrator', 'admin@basenest.local', 1, 1, 0) ON DUPLICATE KEY
UPDATE `nickname` =
VALUES
    (`nickname`);

INSERT INTO
    `t_sys_role` (`id`, `name`, `name_en`, `code`, `description`, `description_en`, `data_scope`, `is_system`, `sort_order`, `status`, `is_deleted`)
VALUES
    (1, '超级管理员', 'Super Admin', 'SUPER_ADMIN', '拥有完全控制权的超级管理员', 'Super administrator with full control', 1, 1, 1, 1, 0),
    (2, '管理员', 'Admin', 'ADMIN', '日常运营管理员', 'Administrator for daily operations', 2, 1, 2, 1, 0),
    (3, '普通用户', 'User', 'USER', '只读访问的普通用户', 'Normal user with read-only access', 3, 1, 3, 1, 0) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);

INSERT INTO
    `t_sys_user_role` (`user_id`, `role_id`, `status`)
VALUES
    (1, 1, 1) ON DUPLICATE KEY
UPDATE `status` =
VALUES
    (`status`);

-- Departments
INSERT INTO
    `t_sys_dept` (`id`, `parent_id`, `name`, `name_en`, `code`, `leader`, `phone`, `email`, `sort_order`, `status`, `is_deleted`)
VALUES
    (1, 0, '总部', 'Headquarters', 'HQ', 'Admin', '13800000000', 'hq@basenest.local', 1, 1, 0),
    (2, 1, '技术部', 'Technology', 'TECH', 'Admin', '13800000001', 'tech@basenest.local', 1, 1, 0),
    (3, 1, '产品部', 'Product', 'PRODUCT', 'Admin', '13800000002', 'product@basenest.local', 2, 1, 0),
    (4, 1, '运营部', 'Operations', 'OPS', 'Admin', '13800000003', 'ops@basenest.local', 3, 1, 0) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);

-- Job titles
INSERT INTO
    `t_sys_job_title` (`id`, `name`, `name_en`, `code`, `level`, `description`, `description_en`, `sort_order`, `status`, `is_deleted`)
VALUES
    (1, '首席执行官', 'CEO', 'CEO', 10, '公司最高负责人', 'Chief Executive Officer', 1, 1, 0),
    (2, '技术总监', 'CTO', 'CTO', 9, '技术负责人', 'Chief Technology Officer', 2, 1, 0),
    (3, '产品经理', 'Product Manager', 'PM', 5, '产品负责人', 'Product Manager', 3, 1, 0),
    (4, '高级工程师', 'Senior Engineer', 'SR_ENG', 6, '高级技术工程师', 'Senior Engineer', 4, 1, 0),
    (5, '工程师', 'Engineer', 'ENG', 4, '技术工程师', 'Engineer', 5, 1, 0) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);

-- Permission codes
INSERT INTO
    `t_sys_permission_code` (`id`, `code`, `name`, `name_en`, `module`, `type`, `description`, `description_en`, `sort_order`, `status`, `is_deleted`)
VALUES
    (1, 'system', '系统管理', 'System', 'system', 'menu', '系统管理模块', 'System management', 1, 1, 0),
    (2, 'system:user', '用户管理', 'User', 'system', 'menu', '用户管理', 'User management', 1, 1, 0),
    (3, 'system:user:list', '用户列表', 'User List', 'system', 'api', '查询用户', 'Query users', 1, 1, 0),
    (4, 'system:user:create', '创建用户', 'Create User', 'system', 'api', '创建用户', 'Create user', 2, 1, 0),
    (5, 'system:user:update', '更新用户', 'Update User', 'system', 'api', '更新用户', 'Update user', 3, 1, 0),
    (6, 'system:user:delete', '删除用户', 'Delete User', 'system', 'api', '删除用户', 'Delete user', 4, 1, 0),
    (7, 'system:role', '角色管理', 'Role', 'system', 'menu', '角色管理', 'Role management', 2, 1, 0),
    (8, 'system:role:list', '角色列表', 'Role List', 'system', 'api', '查询角色', 'Query roles', 1, 1, 0),
    (9, 'system:role:create', '创建角色', 'Create Role', 'system', 'api', '创建角色', 'Create role', 2, 1, 0),
    (10, 'system:role:update', '更新角色', 'Update Role', 'system', 'api', '更新角色', 'Update role', 3, 1, 0),
    (11, 'system:role:delete', '删除角色', 'Delete Role', 'system', 'api', '删除角色', 'Delete role', 4, 1, 0),
    (12, 'system:permission', '权限管理', 'Permission', 'system', 'menu', '权限管理', 'Permission management', 3, 1, 0),
    (13, 'system:permission:list', '权限列表', 'Permission List', 'system', 'api', '查询权限', 'Query permissions', 1, 1, 0),
    (14, 'system:permission:create', '创建权限', 'Create Permission', 'system', 'api', '创建权限', 'Create permission', 2, 1, 0),
    (15, 'system:permission:update', '更新权限', 'Update Permission', 'system', 'api', '更新权限', 'Update permission', 3, 1, 0),
    (16, 'system:permission:delete', '删除权限', 'Delete Permission', 'system', 'api', '删除权限', 'Delete permission', 4, 1, 0),
    (17, 'system:menu', '菜单管理', 'Menu', 'system', 'menu', '菜单管理', 'Menu management', 4, 1, 0),
    (18, 'system:menu:list', '菜单列表', 'Menu List', 'system', 'api', '查询菜单', 'Query menus', 1, 1, 0),
    (19, 'system:menu:create', '创建菜单', 'Create Menu', 'system', 'api', '创建菜单', 'Create menu', 2, 1, 0),
    (20, 'system:menu:update', '更新菜单', 'Update Menu', 'system', 'api', '更新菜单', 'Update menu', 3, 1, 0),
    (21, 'system:menu:delete', '删除菜单', 'Delete Menu', 'system', 'api', '删除菜单', 'Delete menu', 4, 1, 0),
    (22, 'system:dept', '部门管理', 'Department', 'system', 'menu', '部门管理', 'Department management', 5, 1, 0),
    (23, 'system:dept:list', '部门列表', 'Department List', 'system', 'api', '查询部门', 'Query departments', 1, 1, 0),
    (24, 'system:dept:create', '创建部门', 'Create Department', 'system', 'api', '创建部门', 'Create department', 2, 1, 0),
    (25, 'system:dept:update', '更新部门', 'Update Department', 'system', 'api', '更新部门', 'Update department', 3, 1, 0),
    (26, 'system:dept:delete', '删除部门', 'Delete Department', 'system', 'api', '删除部门', 'Delete department', 4, 1, 0),
    (27, 'system:job', '职务管理', 'Job Title', 'system', 'menu', '职务管理', 'Job title management', 6, 1, 0),
    (28, 'system:job:list', '职务列表', 'Job Title List', 'system', 'api', '查询职务', 'Query job titles', 1, 1, 0),
    (29, 'system:job:create', '创建职务', 'Create Job Title', 'system', 'api', '创建职务', 'Create job title', 2, 1, 0),
    (30, 'system:job:update', '更新职务', 'Update Job Title', 'system', 'api', '更新职务', 'Update job title', 3, 1, 0),
    (31, 'system:job:delete', '删除职务', 'Delete Job Title', 'system', 'api', '删除职务', 'Delete job title', 4, 1, 0),
    (32, 'vendor', '供应商', 'Vendor', 'vendor', 'menu', '供应商管理', 'Vendor management', 1, 1, 0),
    (33, 'vendor:list', '供应商列表', 'Vendor List', 'vendor', 'api', '查询供应商', 'Query vendors', 1, 1, 0),
    (34, 'vendor:create', '创建供应商', 'Create Vendor', 'vendor', 'api', '创建供应商', 'Create vendor', 2, 1, 0),
    (35, 'vendor:update', '更新供应商', 'Update Vendor', 'vendor', 'api', '更新供应商', 'Update vendor', 3, 1, 0),
    (36, 'vendor:delete', '删除供应商', 'Delete Vendor', 'vendor', 'api', '删除供应商', 'Delete vendor', 4, 1, 0),
    (37, 'vendor:model', '模型管理', 'Model Management', 'vendor', 'menu', '模型管理', 'Model management', 2, 1, 0),
    (38, 'vendor:model:list', '模型列表', 'Model List', 'vendor', 'api', '查询模型', 'Query models', 1, 1, 0),
    (39, 'vendor:model:create', '创建模型', 'Create Model', 'vendor', 'api', '创建模型', 'Create model', 2, 1, 0),
    (40, 'vendor:model:update', '更新模型', 'Update Model', 'vendor', 'api', '更新模型', 'Update model', 3, 1, 0),
    (41, 'vendor:model:delete', '删除模型', 'Delete Model', 'vendor', 'api', '删除模型', 'Delete model', 4, 1, 0),
    (42, 'economy', '经济系统管理', 'Economy Management', 'economy', 'menu', '经济系统管理', 'Economy management', 1, 1, 0),
    (43, 'economy:billing', '计费管理', 'Billing', 'economy', 'menu', '计费管理', 'Billing management', 1, 1, 0),
    (44, 'economy:billing:list', '计费列表', 'Billing List', 'economy', 'api', '查询计费', 'Query billing', 1, 1, 0),
    (45, 'economy:billing:update', '更新计费', 'Update Billing', 'economy', 'api', '更新计费', 'Update billing', 2, 1, 0),
    (46, 'economy:currency', '货币管理', 'Currency', 'economy', 'menu', '货币管理', 'Currency management', 2, 1, 0),
    (47, 'economy:currency:list', '货币列表', 'Currency List', 'economy', 'api', '查询货币', 'Query currencies', 1, 1, 0),
    (48, 'economy:currency:create', '创建货币', 'Create Currency', 'economy', 'api', '创建货币', 'Create currency', 2, 1, 0),
    (49, 'economy:currency:update', '更新货币', 'Update Currency', 'economy', 'api', '更新货币', 'Update currency', 3, 1, 0),
    (50, 'economy:currency:delete', '删除货币', 'Delete Currency', 'economy', 'api', '删除货币', 'Delete currency', 4, 1, 0),
    (51, 'economy:exchange-rate', '汇率管理', 'Exchange Rate', 'economy', 'menu', '汇率管理', 'Exchange rate management', 3, 1, 0),
    (52, 'economy:exchange-rate:list', '汇率列表', 'Exchange Rate List', 'economy', 'api', '查询汇率', 'Query exchange rates', 1, 1, 0),
    (53, 'economy:exchange-rate:create', '创建汇率', 'Create Exchange Rate', 'economy', 'api', '创建汇率', 'Create exchange rate', 2, 1, 0),
    (54, 'economy:exchange-rate:update', '更新汇率', 'Update Exchange Rate', 'economy', 'api', '更新汇率', 'Update exchange rate', 3, 1, 0),
    (55, 'economy:exchange-rate:delete', '删除汇率', 'Delete Exchange Rate', 'economy', 'api', '删除汇率', 'Delete exchange rate', 4, 1, 0),
    (56, 'economy:model-billing', '模型计费', 'Model Billing', 'economy', 'menu', '模型计费管理', 'Model billing management', 4, 1, 0),
    (57, 'economy:model-billing:list', '模型计费列表', 'Model Billing List', 'economy', 'api', '查询模型计费', 'Query model billing', 1, 1, 0),
    (58, 'economy:model-billing:create', '创建模型计费', 'Create Model Billing', 'economy', 'api', '创建模型计费', 'Create model billing', 2, 1, 0),
    (59, 'economy:model-billing:update', '更新模型计费', 'Update Model Billing', 'economy', 'api', '更新模型计费', 'Update model billing', 3, 1, 0),
    (60, 'economy:model-billing:delete', '删除模型计费', 'Delete Model Billing', 'economy', 'api', '删除模型计费', 'Delete model billing', 4, 1, 0),
    (61, 'economy:credit-rate', '积分汇率', 'Credit Rate', 'economy', 'menu', '积分汇率管理', 'Credit rate management', 5, 1, 0),
    (62, 'economy:credit-rate:list', '积分汇率列表', 'Credit Rate List', 'economy', 'api', '查询积分汇率', 'Query credit rates', 1, 1, 0),
    (63, 'economy:credit-rate:create', '创建积分汇率', 'Create Credit Rate', 'economy', 'api', '创建积分汇率', 'Create credit rate', 2, 1, 0),
    (64, 'economy:credit-rate:update', '更新积分汇率', 'Update Credit Rate', 'economy', 'api', '更新积分汇率', 'Update credit rate', 3, 1, 0),
    (65, 'economy:credit-rate:delete', '删除积分汇率', 'Delete Credit Rate', 'economy', 'api', '删除积分汇率', 'Delete credit rate', 4, 1, 0),
    (66, 'service', '业务系统管理', 'Service Management', 'service', 'menu', '业务系统管理', 'Service management', 4, 1, 0),
    (67, 'service:user', '业务用户管理', 'Service User', 'service', 'menu', '业务用户管理', 'Service user management', 1, 1, 0),
    (68, 'service:user:list', '业务用户列表', 'Service User List', 'service', 'api', '查询业务用户', 'Query service users', 1, 1, 0),
    (69, 'service:user:create', '创建业务用户', 'Create Service User', 'service', 'api', '创建业务用户', 'Create service user', 2, 1, 0),
    (70, 'service:user:update', '更新业务用户', 'Update Service User', 'service', 'api', '更新业务用户', 'Update service user', 3, 1, 0),
    (71, 'service:user:delete', '删除业务用户', 'Delete Service User', 'service', 'api', '删除业务用户', 'Delete service user', 4, 1, 0),
    (72, 'service:app', '应用管理', 'App Management', 'service', 'menu', '应用管理', 'App management', 2, 1, 0),
    (73, 'service:app:list', '应用列表', 'App List', 'service', 'api', '查询应用', 'Query apps', 1, 1, 0),
    (74, 'service:app:create', '创建应用', 'Create App', 'service', 'api', '创建应用', 'Create app', 2, 1, 0),
    (75, 'service:app:update', '更新应用', 'Update App', 'service', 'api', '更新应用', 'Update app', 3, 1, 0),
    (76, 'service:app:delete', '删除应用', 'Delete App', 'service', 'api', '删除应用', 'Delete app', 4, 1, 0),
    (77, 'service:tenant', '租户管理', 'Tenant Management', 'service', 'menu', '租户管理', 'Tenant management', 3, 1, 0),
    (78, 'service:tenant:list', '租户列表', 'Tenant List', 'service', 'api', '查询租户', 'Query tenants', 1, 1, 0),
    (79, 'service:tenant:create', '创建租户', 'Create Tenant', 'service', 'api', '创建租户', 'Create tenant', 2, 1, 0),
    (80, 'service:tenant:update', '更新租户', 'Update Tenant', 'service', 'api', '更新租户', 'Update tenant', 3, 1, 0),
    (81, 'service:tenant:delete', '删除租户', 'Delete Tenant', 'service', 'api', '删除租户', 'Delete tenant', 4, 1, 0),
    (82, 'service:usage', '用量统计', 'Usage Statistics', 'service', 'menu', '用量统计', 'Usage statistics', 4, 1, 0),
    (83, 'service:usage:list', '用量列表', 'Usage List', 'service', 'api', '查询用量', 'Query usage', 1, 1, 0),
    (84, 'service:integral', '积分管理', 'Integral Management', 'service', 'menu', '积分管理', 'Integral management', 5, 1, 0),
    (85, 'service:integral:list', '积分列表', 'Integral List', 'service', 'api', '查询积分', 'Query integrals', 1, 1, 0),
    (86, 'service:integral:update', '更新积分', 'Update Integral', 'service', 'api', '更新积分', 'Update integral', 2, 1, 0),
    (87, 'service:member', '会员管理', 'Member Management', 'service', 'menu', '会员管理', 'Member management', 6, 1, 0),
    (88, 'service:member:list', '会员列表', 'Member List', 'service', 'api', '查询会员', 'Query members', 1, 1, 0),
    (89, 'service:member:update', '更新会员', 'Update Member', 'service', 'api', '更新会员', 'Update member', 2, 1, 0),
    (90, 'service:cost-record', '消费记录', 'Cost Record', 'service', 'menu', '消费记录管理', 'Cost record management', 7, 1, 0),
    (91, 'service:cost-record:list', '消费记录列表', 'Cost Record List', 'service', 'api', '查询消费记录', 'Query cost records', 1, 1, 0),
    (92, 'service:cost-record:delete', '删除消费记录', 'Delete Cost Record', 'service', 'api', '删除消费记录', 'Delete cost record', 2, 1, 0) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);

-- Role-permission bindings
INSERT INTO
    `t_sys_role_permissions` (`role_id`, `permission_code`, `status`)
VALUES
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
    (1, 'system:dept', 1),
    (1, 'system:dept:list', 1),
    (1, 'system:dept:create', 1),
    (1, 'system:dept:update', 1),
    (1, 'system:dept:delete', 1),
    (1, 'system:job', 1),
    (1, 'system:job:list', 1),
    (1, 'system:job:create', 1),
    (1, 'system:job:update', 1),
    (1, 'system:job:delete', 1),
    (1, 'vendor', 1),
    (1, 'vendor:list', 1),
    (1, 'vendor:create', 1),
    (1, 'vendor:update', 1),
    (1, 'vendor:delete', 1),
    (1, 'vendor:model', 1),
    (1, 'vendor:model:list', 1),
    (1, 'vendor:model:create', 1),
    (1, 'vendor:model:update', 1),
    (1, 'vendor:model:delete', 1),
    (1, 'economy', 1),
    (1, 'economy:billing', 1),
    (1, 'economy:billing:list', 1),
    (1, 'economy:billing:update', 1),
    (1, 'economy:currency', 1),
    (1, 'economy:currency:list', 1),
    (1, 'economy:currency:create', 1),
    (1, 'economy:currency:update', 1),
    (1, 'economy:currency:delete', 1),
    (1, 'economy:exchange-rate', 1),
    (1, 'economy:exchange-rate:list', 1),
    (1, 'economy:exchange-rate:create', 1),
    (1, 'economy:exchange-rate:update', 1),
    (1, 'economy:exchange-rate:delete', 1),
    (1, 'economy:model-billing', 1),
    (1, 'economy:model-billing:list', 1),
    (1, 'economy:model-billing:create', 1),
    (1, 'economy:model-billing:update', 1),
    (1, 'economy:model-billing:delete', 1),
    (1, 'economy:credit-rate', 1),
    (1, 'economy:credit-rate:list', 1),
    (1, 'economy:credit-rate:create', 1),
    (1, 'economy:credit-rate:update', 1),
    (1, 'economy:credit-rate:delete', 1),
    (1, 'service', 1),
    (1, 'service:user', 1),
    (1, 'service:user:list', 1),
    (1, 'service:user:create', 1),
    (1, 'service:user:update', 1),
    (1, 'service:user:delete', 1),
    (1, 'service:app', 1),
    (1, 'service:app:list', 1),
    (1, 'service:app:create', 1),
    (1, 'service:app:update', 1),
    (1, 'service:app:delete', 1),
    (1, 'service:tenant', 1),
    (1, 'service:tenant:list', 1),
    (1, 'service:tenant:create', 1),
    (1, 'service:tenant:update', 1),
    (1, 'service:tenant:delete', 1),
    (1, 'service:usage', 1),
    (1, 'service:usage:list', 1),
    (1, 'service:integral', 1),
    (1, 'service:integral:list', 1),
    (1, 'service:integral:update', 1),
    (1, 'service:member', 1),
    (1, 'service:member:list', 1),
    (1, 'service:member:update', 1),
    (1, 'service:cost-record', 1),
    (1, 'service:cost-record:list', 1),
    (1, 'service:cost-record:delete', 1),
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
    (2, 'system:dept', 1),
    (2, 'system:dept:list', 1),
    (2, 'system:dept:create', 1),
    (2, 'system:dept:update', 1),
    (2, 'system:job', 1),
    (2, 'system:job:list', 1),
    (2, 'system:job:create', 1),
    (2, 'system:job:update', 1),
    (2, 'vendor', 1),
    (2, 'vendor:list', 1),
    (2, 'vendor:create', 1),
    (2, 'vendor:update', 1),
    (2, 'vendor:model', 1),
    (2, 'vendor:model:list', 1),
    (2, 'vendor:model:create', 1),
    (2, 'vendor:model:update', 1),
    (2, 'economy', 1),
    (2, 'economy:billing', 1),
    (2, 'economy:billing:list', 1),
    (2, 'economy:billing:update', 1),
    (2, 'economy:currency', 1),
    (2, 'economy:currency:list', 1),
    (2, 'economy:currency:create', 1),
    (2, 'economy:currency:update', 1),
    (2, 'economy:exchange-rate', 1),
    (2, 'economy:exchange-rate:list', 1),
    (2, 'economy:exchange-rate:create', 1),
    (2, 'economy:exchange-rate:update', 1),
    (2, 'economy:model-billing', 1),
    (2, 'economy:model-billing:list', 1),
    (2, 'economy:model-billing:create', 1),
    (2, 'economy:model-billing:update', 1),
    (2, 'economy:credit-rate', 1),
    (2, 'economy:credit-rate:list', 1),
    (2, 'economy:credit-rate:create', 1),
    (2, 'economy:credit-rate:update', 1),
    (2, 'service', 1),
    (2, 'service:user', 1),
    (2, 'service:user:list', 1),
    (2, 'service:user:create', 1),
    (2, 'service:user:update', 1),
    (2, 'service:app', 1),
    (2, 'service:app:list', 1),
    (2, 'service:app:create', 1),
    (2, 'service:app:update', 1),
    (2, 'service:tenant', 1),
    (2, 'service:tenant:list', 1),
    (2, 'service:tenant:create', 1),
    (2, 'service:tenant:update', 1),
    (2, 'service:usage', 1),
    (2, 'service:usage:list', 1),
    (2, 'service:integral', 1),
    (2, 'service:integral:list', 1),
    (2, 'service:integral:update', 1),
    (2, 'service:member', 1),
    (2, 'service:member:list', 1),
    (2, 'service:member:update', 1),
    (2, 'service:cost-record', 1),
    (2, 'service:cost-record:list', 1),
    (3, 'system', 1),
    (3, 'system:user', 1),
    (3, 'system:user:list', 1),
    (3, 'system:role', 1),
    (3, 'system:role:list', 1),
    (3, 'system:permission', 1),
    (3, 'system:permission:list', 1),
    (3, 'system:menu', 1),
    (3, 'system:menu:list', 1),
    (3, 'system:dept', 1),
    (3, 'system:dept:list', 1),
    (3, 'system:job', 1),
    (3, 'system:job:list', 1),
    (3, 'vendor', 1),
    (3, 'vendor:list', 1),
    (3, 'vendor:model', 1),
    (3, 'vendor:model:list', 1),
    (3, 'economy', 1),
    (3, 'economy:billing', 1),
    (3, 'economy:billing:list', 1),
    (3, 'economy:currency', 1),
    (3, 'economy:currency:list', 1),
    (3, 'economy:exchange-rate', 1),
    (3, 'economy:exchange-rate:list', 1),
    (3, 'economy:model-billing', 1),
    (3, 'economy:model-billing:list', 1),
    (3, 'economy:credit-rate', 1),
    (3, 'economy:credit-rate:list', 1),
    (3, 'service', 1),
    (3, 'service:user', 1),
    (3, 'service:user:list', 1),
    (3, 'service:app', 1),
    (3, 'service:app:list', 1),
    (3, 'service:tenant', 1),
    (3, 'service:tenant:list', 1),
    (3, 'service:usage', 1),
    (3, 'service:usage:list', 1),
    (3, 'service:integral', 1),
    (3, 'service:integral:list', 1),
    (3, 'service:member', 1),
    (3, 'service:member:list', 1),
    (3, 'service:cost-record', 1),
    (3, 'service:cost-record:list', 1) ON DUPLICATE KEY
UPDATE `status` =
VALUES
    (`status`);

-- Menus
INSERT INTO
    `t_sys_menu` (`id`, `parent_id`, `level`, `name`, `name_en`, `code`, `icon`, `permission`, `sort_order`, `visible`, `status`, `is_deleted`)
VALUES
    (1, 0, 1, '经济系统管理', 'Economy Management', 'economy', 'DollarOutlined', NULL, 1, 1, 1, 0),
    (2, 1, 2, '计费管理', 'Billing', 'economy:billing:list', 'CalculatorOutlined', 'economy:billing:list', 1, 1, 1, 0),
    (3, 1, 2, '货币管理', 'Currency', 'economy:currency:list', 'MoneyOutlined', 'economy:currency:list', 2, 1, 1, 0),
    (4, 1, 2, '汇率管理', 'Exchange Rate', 'economy:exchange-rate:list', 'SwapOutlined', 'economy:exchange-rate:list', 3, 1, 1, 0),
    (5, 1, 2, '模型计费', 'Model Billing', 'economy:model-billing:list', 'FileTextOutlined', 'economy:model-billing:list', 4, 1, 1, 0),
    (6, 1, 2, '积分汇率', 'Credit Rate', 'economy:credit-rate:list', 'PercentageOutlined', 'economy:credit-rate:list', 5, 1, 1, 0),
    (7, 0, 1, '供应商', 'Vendor', 'vendor', 'ShopOutlined', NULL, 2, 1, 1, 0),
    (8, 7, 2, '供应商管理', 'Vendor Management', 'vendor:list', 'TeamOutlined', 'vendor:list', 1, 1, 1, 0),
    (9, 7, 2, '模型管理', 'Model Management', 'vendor:model:list', 'AppstoreOutlined', 'vendor:model:list', 2, 1, 1, 0),
    (10, 0, 1, '系统管理', 'System', 'system', 'SettingOutlined', NULL, 3, 1, 1, 0),
    (11, 10, 2, '用户管理', 'User', 'system:user:list', 'UserOutlined', 'system:user:list', 1, 1, 1, 0),
    (12, 10, 2, '角色管理', 'Role', 'system:role:list', 'TeamOutlined', 'system:role:list', 2, 1, 1, 0),
    (13, 10, 2, '权限管理', 'Permission', 'system:permission:list', 'SafetyOutlined', 'system:permission:list', 3, 1, 1, 0),
    (14, 10, 2, '菜单管理', 'Menu', 'system:menu:list', 'MenuOutlined', 'system:menu:list', 4, 1, 1, 0),
    (15, 10, 2, '部门管理', 'Department', 'system:dept:list', 'BuildingOutlined', 'system:dept:list', 5, 1, 1, 0),
    (16, 10, 2, '职务管理', 'Job Title', 'system:job:list', 'BriefcaseOutlined', 'system:job:list', 6, 1, 1, 0),
    (17, 0, 1, '业务系统管理', 'Service Management', 'service', 'CloudOutlined', NULL, 4, 1, 1, 0),
    (18, 17, 2, '业务用户管理', 'Service User', 'service:user:list', 'UserOutlined', 'service:user:list', 1, 1, 1, 0),
    (19, 17, 2, '应用管理', 'App Management', 'service:app:list', 'AppstoreOutlined', 'service:app:list', 2, 1, 1, 0),
    (20, 17, 2, '租户管理', 'Tenant Management', 'service:tenant:list', 'TeamOutlined', 'service:tenant:list', 3, 1, 1, 0),
    (21, 17, 2, '用量统计', 'Usage Statistics', 'service:usage:list', 'BarChartOutlined', 'service:usage:list', 4, 1, 1, 0),
    (22, 17, 2, '积分管理', 'Integral Management', 'service:integral:list', 'DollarOutlined', 'service:integral:list', 5, 1, 1, 0),
    (23, 17, 2, '会员管理', 'Member Management', 'service:member:list', 'CrownOutlined', 'service:member:list', 6, 1, 1, 0),
    (24, 17, 2, '消费记录', 'Cost Record', 'service:cost-record:list', 'FileTextOutlined', 'service:cost-record:list', 7, 1, 1, 0) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);