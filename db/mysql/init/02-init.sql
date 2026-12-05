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
        `sort_order` INT NOT NULL DEFAULT 0 COMMENT 'Display sort order',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_code` (`code`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`),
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
-- Currency table (fiat currency)
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_currency` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `currency_code` VARCHAR(8) NOT NULL COMMENT 'Currency code',
        `currency_name` VARCHAR(64) NOT NULL COMMENT 'Currency name',
        `currency_name_en` VARCHAR(64) DEFAULT NULL COMMENT 'Currency name (English)',
        `symbol` VARCHAR(8) DEFAULT NULL COMMENT 'Currency symbol',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_currency_code` (`currency_code`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'Fiat currency table';

INSERT INTO
    `t_sys_currency` (`id`, `currency_code`, `currency_name`, `currency_name_en`, `symbol`, `status`, `is_deleted`)
VALUES
    (1, 'USD', '美元', 'US Dollar', '$', 1, 0),
    (2, 'CNY', '人民币', 'Chinese Yuan', '¥', 1, 0),
    (3, 'EUR', '欧元', 'Euro', '€', 1, 0),
    (4, 'GBP', '英镑', 'British Pound', '£', 1, 0),
    (5, 'JPY', '日元', 'Japanese Yen', '¥', 1, 0),
    (6, 'KRW', '韩元', 'South Korean Won', '₩', 1, 0),
    (7, 'HKD', '港币', 'Hong Kong Dollar', 'HK$', 1, 0),
    (8, 'AUD', '澳元', 'Australian Dollar', 'A$', 1, 0),
    (9, 'CAD', '加元', 'Canadian Dollar', 'C$', 1, 0),
    (10, 'SGD', '新加坡元', 'Singapore Dollar', 'S$', 1, 0) ON DUPLICATE KEY
UPDATE `currency_name` =
VALUES
    (`currency_name`);

-- ============================================================
-- Exchange rate table (fiat to credit)
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_exchange_rate` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `currency_id` BIGINT UNSIGNED NOT NULL COMMENT 'Currency id (t_sys_currency.id)',
        `credit_amount` DECIMAL(16, 8) NOT NULL DEFAULT 1.00000000 COMMENT 'Credit amount',
        `fiat_amount` DECIMAL(16, 8) NOT NULL DEFAULT 1.00000000 COMMENT 'Fiat amount for 1 credit',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_currency_credit` (`currency_id`, `credit_amount`),
        KEY `idx_currency_id` (`currency_id`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`),
        CONSTRAINT `fk_exchange_rate_currency` FOREIGN KEY (`currency_id`) REFERENCES `t_sys_currency` (`id`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'Exchange rate table (fiat to credit)';

INSERT INTO
    `t_sys_exchange_rate` (`id`, `currency_id`, `credit_amount`, `fiat_amount`, `status`, `is_deleted`)
VALUES
    (1, 1, 1.00000000, 0.01000000, 1, 0),
    (2, 2, 1.00000000, 0.07000000, 1, 0),
    (3, 3, 1.00000000, 0.01100000, 1, 0),
    (4, 4, 1.00000000, 0.00950000, 1, 0),
    (5, 5, 1.00000000, 1.50000000, 1, 0),
    (6, 6, 1.00000000, 13.50000000, 1, 0),
    (7, 7, 1.00000000, 0.07800000, 1, 0),
    (8, 8, 1.00000000, 0.01500000, 1, 0),
    (9, 9, 1.00000000, 0.01370000, 1, 0),
    (10, 10, 1.00000000, 0.01350000, 1, 0) ON DUPLICATE KEY
UPDATE `fiat_amount` =
VALUES
    (`fiat_amount`);

-- ============================================================
-- System billing table (credit billing per model unit)
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_billing` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `vendor_id` BIGINT UNSIGNED NOT NULL COMMENT 'Vendor id (t_sys_ai_vendor.id)',
        `model_id` BIGINT UNSIGNED NOT NULL COMMENT 'Model id (t_sys_ai_model.id)',
        `billing_unit_id` BIGINT UNSIGNED NOT NULL COMMENT 'Billing unit id (t_sys_dict_model_billing_unit.id)',
        `credit_amount` DECIMAL(16, 8) NOT NULL DEFAULT 0.00000000 COMMENT 'Credit amount per billing unit',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_vendor_model_unit` (`vendor_id`, `model_id`, `billing_unit_id`),
        KEY `idx_vendor_id` (`vendor_id`),
        KEY `idx_model_id` (`model_id`),
        KEY `idx_billing_unit_id` (`billing_unit_id`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'System billing table (credit billing per model unit)';

-- ============================================================
-- System operation log table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_operation_log` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `user_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Operator user id',
        `username` VARCHAR(64) DEFAULT NULL COMMENT 'Operator username',
        `module` VARCHAR(64) NOT NULL COMMENT 'Module name',
        `operation` VARCHAR(64) NOT NULL COMMENT 'Operation type',
        `method` VARCHAR(255) DEFAULT NULL COMMENT 'Request method signature',
        `params` TEXT DEFAULT NULL COMMENT 'Request parameters',
        `result` TEXT DEFAULT NULL COMMENT 'Operation result',
        `ip_address` VARCHAR(64) DEFAULT NULL COMMENT 'Request IP',
        `user_agent` VARCHAR(512) DEFAULT NULL COMMENT 'User agent',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-failed 1-success',
        `error_msg` TEXT DEFAULT NULL COMMENT 'Error message',
        `duration_ms` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Duration in ms',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        KEY `idx_user_id` (`user_id`),
        KEY `idx_module` (`module`),
        KEY `idx_status` (`status`),
        KEY `idx_create_time` (`create_time`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'System operation log';

-- ============================================================
-- Member type dictionary table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_dict_member_type` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `code` VARCHAR(64) NOT NULL COMMENT 'Member type code',
        `name` VARCHAR(64) NOT NULL COMMENT 'Member type name (Chinese)',
        `name_en` VARCHAR(64) NOT NULL COMMENT 'Member type name (English)',
        `duration_days` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Duration in days',
        `price` DECIMAL(16, 8) NOT NULL DEFAULT 0.00000000 COMMENT 'Default price',
        `currency` VARCHAR(8) NOT NULL DEFAULT 'USD' COMMENT 'Currency',
        `sort_order` INT NOT NULL DEFAULT 0 COMMENT 'Display sort order',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_code` (`code`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`),
        KEY `idx_sort_order` (`sort_order`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'Member type dictionary';

-- ============================================================
-- Model billing unit dictionary table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_dict_model_billing_unit` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `modality` VARCHAR(16) NOT NULL COMMENT 'Modality: chat / image / video / audio',
        `code` VARCHAR(64) NOT NULL COMMENT 'Billing unit code',
        `name` VARCHAR(64) NOT NULL COMMENT 'Billing unit name (Chinese)',
        `name_en` VARCHAR(64) NOT NULL COMMENT 'Billing unit name (English)',
        `sort_order` INT NOT NULL DEFAULT 0 COMMENT 'Display sort order',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_modality_code` (`modality`, `code`),
        KEY `idx_modality` (`modality`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`),
        KEY `idx_sort_order` (`sort_order`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'Model billing unit dictionary';

INSERT INTO
    `t_sys_dict_model_billing_unit` (`id`, `modality`, `code`, `name`, `name_en`, `sort_order`, `status`, `is_deleted`)
VALUES
    (1, 'chat', 'k_token', '千token', 'K Tokens', 1, 1, 0),
    (2, 'chat', 'token', 'token', 'Tokens', 2, 1, 0),
    (3, 'image', 'image', '张', 'Images', 1, 1, 0),
    (4, 'video', 'second', '秒', 'Seconds', 1, 1, 0),
    (5, 'audio', 'second', '秒', 'Seconds', 1, 1, 0) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);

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

-- System role initialization data
INSERT INTO
    `t_sys_role` (`id`, `name`, `name_en`, `code`, `description`, `description_en`, `sort_order`, `status`, `is_deleted`)
VALUES
    (1, '超级管理员', 'Super Admin', 'SUPER_ADMIN', '拥有完全控制权的超级管理员', 'Super administrator with full control', 1, 1, 0),
    (2, '管理员', 'Admin', 'ADMIN', '日常运营管理员', 'Administrator for daily operations', 2, 1, 0),
    (3, '普通用户', 'User', 'USER', '只读访问的普通用户', 'Normal user with read-only access', 3, 1, 0) ON DUPLICATE KEY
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

-- Member type dictionary initialization
INSERT INTO
    `t_sys_dict_member_type` (`id`, `code`, `name`, `name_en`, `duration_days`, `price`, `currency`, `sort_order`, `status`, `is_deleted`)
VALUES
    (1, 'weekly', '周卡', 'Weekly', 7, 2.99000000, 'USD', 1, 1, 0),
    (2, 'monthly', '月卡', 'Monthly', 30, 9.99000000, 'USD', 2, 1, 0),
    (3, 'quarterly', '季卡', 'Quarterly', 90, 24.99000000, 'USD', 3, 1, 0),
    (4, 'yearly', '年卡', 'Yearly', 365, 99.99000000, 'USD', 4, 1, 0) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`),
    `name_en` =
VALUES
    (`name_en`);

-- Permission codes: system type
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
    (32, 'system:vendor', '供应商', 'Vendor', 'system', 'menu', '供应商管理', 'Vendor management', 1, 1, 0),
    (33, 'system:vendor:list', '供应商列表', 'Vendor List', 'system', 'api', '查询供应商', 'Query vendors', 1, 1, 0),
    (34, 'system:vendor:create', '创建供应商', 'Create Vendor', 'system', 'api', '创建供应商', 'Create vendor', 2, 1, 0),
    (35, 'system:vendor:update', '更新供应商', 'Update Vendor', 'system', 'api', '更新供应商', 'Update vendor', 3, 1, 0),
    (36, 'system:vendor:delete', '删除供应商', 'Delete Vendor', 'system', 'api', '删除供应商', 'Delete vendor', 4, 1, 0),
    (37, 'system:vendor:model', '模型管理', 'Model Management', 'system', 'menu', '模型管理', 'Model management', 2, 1, 0),
    (38, 'system:vendor:model:list', '模型列表', 'Model List', 'system', 'api', '查询模型', 'Query models', 1, 1, 0),
    (39, 'system:vendor:model:create', '创建模型', 'Create Model', 'system', 'api', '创建模型', 'Create model', 2, 1, 0),
    (40, 'system:vendor:model:update', '更新模型', 'Update Model', 'system', 'api', '更新模型', 'Update model', 3, 1, 0),
    (41, 'system:vendor:model:delete', '删除模型', 'Delete Model', 'system', 'api', '删除模型', 'Delete model', 4, 1, 0),
    (42, 'system:vendor:model:billing', '模型计费', 'Model Billing', 'system', 'menu', '模型计费管理', 'Model billing management', 3, 1, 0),
    (43, 'system:vendor:model:billing:list', '模型计费列表', 'Model Billing List', 'system', 'api', '查询模型计费', 'Query model billing', 1, 1, 0),
    (44, 'system:vendor:model:billing:create', '创建模型计费', 'Create Model Billing', 'system', 'api', '创建模型计费', 'Create model billing', 2, 1, 0),
    (45, 'system:vendor:model:billing:update', '更新模型计费', 'Update Model Billing', 'system', 'api', '更新模型计费', 'Update model billing', 3, 1, 0),
    (46, 'system:vendor:model:billing:delete', '删除模型计费', 'Delete Model Billing', 'system', 'api', '删除模型计费', 'Delete model billing', 4, 1, 0),
    (47, 'system:economy', '经济系统管理', 'Economy Management', 'system', 'menu', '经济系统管理', 'Economy management', 1, 1, 0),
    (48, 'system:economy:billing', '计费管理', 'Billing', 'system', 'menu', '计费管理', 'Billing management', 1, 1, 0),
    (49, 'system:economy:billing:list', '计费列表', 'Billing List', 'system', 'api', '查询计费', 'Query billing', 1, 1, 0),
    (50, 'system:economy:billing:create', '创建计费', 'Create Billing', 'system', 'api', '创建计费', 'Create billing', 2, 1, 0),
    (51, 'system:economy:billing:update', '更新计费', 'Update Billing', 'system', 'api', '更新计费', 'Update billing', 3, 1, 0),
    (52, 'system:economy:billing:delete', '删除计费', 'Delete Billing', 'system', 'api', '删除计费', 'Delete billing', 4, 1, 0),
    (53, 'system:economy:exchange-rate', '汇率管理', 'Exchange Rate', 'system', 'menu', '汇率管理', 'Exchange rate management', 2, 1, 0),
    (54, 'system:economy:exchange-rate:list', '汇率列表', 'Exchange Rate List', 'system', 'api', '查询汇率', 'Query exchange rates', 1, 1, 0),
    (55, 'system:economy:exchange-rate:create', '创建汇率', 'Create Exchange Rate', 'system', 'api', '创建汇率', 'Create exchange rate', 2, 1, 0),
    (56, 'system:economy:exchange-rate:update', '更新汇率', 'Update Exchange Rate', 'system', 'api', '更新汇率', 'Update exchange rate', 3, 1, 0),
    (57, 'system:economy:exchange-rate:delete', '删除汇率', 'Delete Exchange Rate', 'system', 'api', '删除汇率', 'Delete exchange rate', 4, 1, 0),
    (58, 'system:economy:currency', '法币管理', 'Fiat Currency', 'system', 'menu', '法币管理', 'Fiat currency management', 3, 1, 0),
    (59, 'system:economy:currency:list', '法币列表', 'Fiat Currency List', 'system', 'api', '查询法币', 'Query fiat currencies', 1, 1, 0),
    (60, 'system:economy:currency:create', '创建法币', 'Create Fiat Currency', 'system', 'api', '创建法币', 'Create fiat currency', 2, 1, 0),
    (61, 'system:economy:currency:update', '更新法币', 'Update Fiat Currency', 'system', 'api', '更新法币', 'Update fiat currency', 3, 1, 0),
    (62, 'system:economy:currency:delete', '删除法币', 'Delete Fiat Currency', 'system', 'api', '删除法币', 'Delete fiat currency', 4, 1, 0),
    (63, 'system:operation-log', '操作日志', 'Operation Log', 'system', 'menu', '系统操作日志', 'System operation log', 7, 1, 0),
    (64, 'system:operation-log:list', '操作日志列表', 'Operation Log List', 'system', 'api', '查询操作日志', 'Query operation logs', 1, 1, 0),
    (65, 'system:operation-log:delete', '删除操作日志', 'Delete Operation Log', 'system', 'api', '删除操作日志', 'Delete operation log', 2, 1, 0),
    (66, 'system:dict', '字典管理', 'Dictionary', 'system', 'menu', '字典管理', 'Dictionary management', 8, 1, 0),
    (67, 'system:dict:member-type', '会员类型字典', 'Member Type Dict', 'system', 'menu', '会员类型字典管理', 'Member type dictionary', 1, 1, 0),
    (68, 'system:dict:member-type:list', '会员类型列表', 'Member Type List', 'system', 'api', '查询会员类型', 'Query member types', 1, 1, 0),
    (69, 'system:dict:member-type:create', '创建会员类型', 'Create Member Type', 'system', 'api', '创建会员类型', 'Create member type', 2, 1, 0),
    (70, 'system:dict:member-type:update', '更新会员类型', 'Update Member Type', 'system', 'api', '更新会员类型', 'Update member type', 3, 1, 0),
    (71, 'system:dict:member-type:delete', '删除会员类型', 'Delete Member Type', 'system', 'api', '删除会员类型', 'Delete member type', 4, 1, 0),
    (72, 'system:dict:model-billing-unit', '模型单位字典', 'Model Billing Unit Dict', 'system', 'menu', '模型单位字典管理', 'Model billing unit dictionary', 2, 1, 0),
    (73, 'system:dict:model-billing-unit:list', '模型单位列表', 'Model Billing Unit List', 'system', 'api', '查询模型单位', 'Query model billing units', 1, 1, 0),
    (74, 'system:dict:model-billing-unit:create', '创建模型单位', 'Create Model Billing Unit', 'system', 'api', '创建模型单位', 'Create model billing unit', 2, 1, 0),
    (75, 'system:dict:model-billing-unit:update', '更新模型单位', 'Update Model Billing Unit', 'system', 'api', '更新模型单位', 'Update model billing unit', 3, 1, 0),
    (76, 'system:dict:model-billing-unit:delete', '删除模型单位', 'Delete Model Billing Unit', 'system', 'api', '删除模型单位', 'Delete model billing unit', 4, 1, 0) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);

-- Add dashboard permissions
INSERT INTO
    `t_sys_permission_code` (`id`, `code`, `name`, `name_en`, `module`, `type`, `description`, `description_en`, `sort_order`, `status`, `is_deleted`)
VALUES
    (116, 'dashboard', '数据大盘', 'Dashboard', 'dashboard', 'menu', '数据大盘模块', 'Dashboard module', 1, 1, 0),
    (117, 'dashboard:monitor', '实时监控大盘', 'Real-time Monitor', 'dashboard', 'menu', '实时监控大盘', 'Real-time monitoring dashboard', 1, 1, 0),
    (118, 'dashboard:monitor:list', '监控大盘列表', 'Monitor List', 'dashboard', 'api', '查询监控大盘', 'Query monitor dashboard', 1, 1, 0),
    (119, 'dashboard:report', '经营报表', 'Business Report', 'dashboard', 'menu', '经营报表', 'Business report', 2, 1, 0),
    (120, 'dashboard:report:list', '经营报表列表', 'Report List', 'dashboard', 'api', '查询经营报表', 'Query business report', 1, 1, 0),
    (121, 'dashboard:revenue', '收入分析', 'Revenue Analysis', 'dashboard', 'menu', '收入分析', 'Revenue analysis', 3, 1, 0),
    (122, 'dashboard:revenue:list', '收入分析列表', 'Revenue List', 'dashboard', 'api', '查询收入分析', 'Query revenue analysis', 1, 1, 0),
    (123, 'dashboard:cost', '成本监控', 'Cost Monitor', 'dashboard', 'menu', '成本监控', 'Cost monitor', 4, 1, 0),
    (124, 'dashboard:cost:list', '成本监控列表', 'Cost List', 'dashboard', 'api', '查询成本监控', 'Query cost monitor', 1, 1, 0),
    (125, 'dashboard:model', '模型效能分析', 'Model Efficiency', 'dashboard', 'menu', '模型效能分析', 'Model efficiency analysis', 5, 1, 0),
    (126, 'dashboard:model:list', '模型效能列表', 'Model List', 'dashboard', 'api', '查询模型效能', 'Query model efficiency', 1, 1, 0),
    (127, 'dashboard:user', '用户价值分析', 'User Value', 'dashboard', 'menu', '用户价值分析', 'User value analysis', 6, 1, 0),
    (128, 'dashboard:user:list', '用户价值列表', 'User Value List', 'dashboard', 'api', '查询用户价值', 'Query user value', 1, 1, 0) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);

-- Permission codes: business type
INSERT INTO
    `t_sys_permission_code` (`id`, `code`, `name`, `name_en`, `module`, `type`, `description`, `description_en`, `sort_order`, `status`, `is_deleted`)
VALUES
    (77, 'business', '业务系统管理', 'Service Management', 'business', 'menu', '业务系统管理', 'Service management', 4, 1, 0),
    (78, 'business:user', '业务用户管理', 'Service User', 'business', 'menu', '业务用户管理', 'Service user management', 1, 1, 0),
    (79, 'business:user:list', '业务用户列表', 'Service User List', 'business', 'api', '查询业务用户', 'Query service users', 1, 1, 0),
    (80, 'business:user:create', '创建业务用户', 'Create Service User', 'business', 'api', '创建业务用户', 'Create service user', 2, 1, 0),
    (81, 'business:user:update', '更新业务用户', 'Update Service User', 'business', 'api', '更新业务用户', 'Update service user', 3, 1, 0),
    (82, 'business:user:delete', '删除业务用户', 'Delete Service User', 'business', 'api', '删除业务用户', 'Delete service user', 4, 1, 0),
    (83, 'business:app', '应用管理', 'App Management', 'business', 'menu', '应用管理', 'App management', 2, 1, 0),
    (84, 'business:app:list', '应用列表', 'App List', 'business', 'api', '查询应用', 'Query apps', 1, 1, 0),
    (85, 'business:app:create', '创建应用', 'Create App', 'business', 'api', '创建应用', 'Create app', 2, 1, 0),
    (86, 'business:app:update', '更新应用', 'Update App', 'business', 'api', '更新应用', 'Update app', 3, 1, 0),
    (87, 'business:app:delete', '删除应用', 'Delete App', 'business', 'api', '删除应用', 'Delete app', 4, 1, 0),
    (88, 'business:usage', '用量统计', 'Usage Statistics', 'business', 'menu', '用量统计', 'Usage statistics', 3, 1, 0),
    (89, 'business:usage:list', '用量列表', 'Usage List', 'business', 'api', '查询用量', 'Query usage', 1, 1, 0),
    (90, 'business:integral', '积分管理', 'Integral Management', 'business', 'menu', '积分管理', 'Integral management', 4, 1, 0),
    (91, 'business:integral:list', '积分列表', 'Integral List', 'business', 'api', '查询积分', 'Query integrals', 1, 1, 0),
    (92, 'business:integral:update', '更新积分', 'Update Integral', 'business', 'api', '更新积分', 'Update integral', 2, 1, 0),
    (93, 'business:member', '会员管理', 'Member Management', 'business', 'menu', '会员管理', 'Member management', 5, 1, 0),
    (94, 'business:member:list', '会员列表', 'Member List', 'business', 'api', '查询会员', 'Query members', 1, 1, 0),
    (95, 'business:member:update', '更新会员', 'Update Member', 'business', 'api', '更新会员', 'Update member', 2, 1, 0),
    (96, 'business:recharge', '充值记录', 'Recharge Record', 'business', 'menu', '充值记录管理', 'Recharge record management', 6, 1, 0),
    (97, 'business:recharge:member-recharge', '会员充值记录', 'Member Recharge', 'business', 'menu', '会员充值记录', 'Member recharge record', 1, 1, 0),
    (98, 'business:recharge:member-recharge:list', '会员充值记录列表', 'Member Recharge List', 'business', 'api', '查询会员充值记录', 'Query member recharge records', 1, 1, 0),
    (99, 'business:recharge:member-recharge:delete', '删除会员充值记录', 'Delete Member Recharge', 'business', 'api', '删除会员充值记录', 'Delete member recharge record', 2, 1, 0),
    (100, 'business:recharge:integral-recharge', '积分充值记录', 'Integral Recharge', 'business', 'menu', '积分充值记录', 'Integral recharge record', 2, 1, 0),
    (101, 'business:recharge:integral-recharge:list', '积分充值记录列表', 'Integral Recharge List', 'business', 'api', '查询积分充值记录', 'Query integral recharge records', 1, 1, 0),
    (102, 'business:recharge:integral-recharge:delete', '删除积分充值记录', 'Delete Integral Recharge', 'business', 'api', '删除积分充值记录', 'Delete integral recharge record', 2, 1, 0),
    (103, 'business:call-record', '调用记录', 'Call Record', 'business', 'menu', '模型调用记录', 'Model call record', 7, 1, 0),
    (104, 'business:call-record:list', '调用记录列表', 'Call Record List', 'business', 'api', '查询调用记录', 'Query call records', 1, 1, 0),
    (105, 'business:call-record:delete', '删除调用记录', 'Delete Call Record', 'business', 'api', '删除调用记录', 'Delete call record', 2, 1, 0) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);

-- Add dashboard role permissions
INSERT INTO
    `t_sys_role_permissions` (`role_id`, `permission_code`, `status`)
VALUES
    (1, 'dashboard', 1),
    (1, 'dashboard:monitor', 1),
    (1, 'dashboard:monitor:list', 1),
    (1, 'dashboard:report', 1),
    (1, 'dashboard:report:list', 1),
    (1, 'dashboard:revenue', 1),
    (1, 'dashboard:revenue:list', 1),
    (1, 'dashboard:cost', 1),
    (1, 'dashboard:cost:list', 1),
    (1, 'dashboard:model', 1),
    (1, 'dashboard:model:list', 1),
    (1, 'dashboard:user', 1),
    (1, 'dashboard:user:list', 1),
    (2, 'dashboard', 1),
    (2, 'dashboard:monitor', 1),
    (2, 'dashboard:monitor:list', 1),
    (2, 'dashboard:report', 1),
    (2, 'dashboard:report:list', 1),
    (2, 'dashboard:revenue', 1),
    (2, 'dashboard:revenue:list', 1),
    (2, 'dashboard:cost', 1),
    (2, 'dashboard:cost:list', 1),
    (2, 'dashboard:model', 1),
    (2, 'dashboard:model:list', 1),
    (2, 'dashboard:user', 1),
    (2, 'dashboard:user:list', 1),
    (3, 'dashboard', 1),
    (3, 'dashboard:monitor', 1),
    (3, 'dashboard:monitor:list', 1),
    (3, 'dashboard:report', 1),
    (3, 'dashboard:report:list', 1),
    (3, 'dashboard:revenue', 1),
    (3, 'dashboard:revenue:list', 1),
    (3, 'dashboard:cost', 1),
    (3, 'dashboard:cost:list', 1),
    (3, 'dashboard:model', 1),
    (3, 'dashboard:model:list', 1),
    (3, 'dashboard:user', 1),
    (3, 'dashboard:user:list', 1),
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
    (1, 'system:vendor', 1),
    (1, 'system:vendor:list', 1),
    (1, 'system:vendor:create', 1),
    (1, 'system:vendor:update', 1),
    (1, 'system:vendor:delete', 1),
    (1, 'system:vendor:model', 1),
    (1, 'system:vendor:model:list', 1),
    (1, 'system:vendor:model:create', 1),
    (1, 'system:vendor:model:update', 1),
    (1, 'system:vendor:model:delete', 1),
    (1, 'system:vendor:model:billing', 1),
    (1, 'system:vendor:model:billing:list', 1),
    (1, 'system:vendor:model:billing:create', 1),
    (1, 'system:vendor:model:billing:update', 1),
    (1, 'system:vendor:model:billing:delete', 1),
    (1, 'system:economy', 1),
    (1, 'system:economy:billing', 1),
    (1, 'system:economy:billing:list', 1),
    (1, 'system:economy:billing:create', 1),
    (1, 'system:economy:billing:update', 1),
    (1, 'system:economy:billing:delete', 1),
    (1, 'system:economy:exchange-rate', 1),
    (1, 'system:economy:exchange-rate:list', 1),
    (1, 'system:economy:exchange-rate:create', 1),
    (1, 'system:economy:exchange-rate:update', 1),
    (1, 'system:economy:exchange-rate:delete', 1),
    (1, 'system:economy:currency', 1),
    (1, 'system:economy:currency:list', 1),
    (1, 'system:economy:currency:create', 1),
    (1, 'system:economy:currency:update', 1),
    (1, 'system:economy:currency:delete', 1),
    (1, 'system:operation-log', 1),
    (1, 'system:operation-log:list', 1),
    (1, 'system:operation-log:delete', 1),
    (1, 'system:dict', 1),
    (1, 'system:dict:member-type', 1),
    (1, 'system:dict:member-type:list', 1),
    (1, 'system:dict:member-type:create', 1),
    (1, 'system:dict:member-type:update', 1),
    (1, 'system:dict:member-type:delete', 1),
    (1, 'system:dict:model-billing-unit', 1),
    (1, 'system:dict:model-billing-unit:list', 1),
    (1, 'system:dict:model-billing-unit:create', 1),
    (1, 'system:dict:model-billing-unit:update', 1),
    (1, 'system:dict:model-billing-unit:delete', 1),
    (1, 'business', 1),
    (1, 'business:user', 1),
    (1, 'business:user:list', 1),
    (1, 'business:user:create', 1),
    (1, 'business:user:update', 1),
    (1, 'business:user:delete', 1),
    (1, 'business:app', 1),
    (1, 'business:app:list', 1),
    (1, 'business:app:create', 1),
    (1, 'business:app:update', 1),
    (1, 'business:app:delete', 1),
    (1, 'business:usage', 1),
    (1, 'business:usage:list', 1),
    (1, 'business:integral', 1),
    (1, 'business:integral:list', 1),
    (1, 'business:integral:update', 1),
    (1, 'business:member', 1),
    (1, 'business:member:list', 1),
    (1, 'business:member:update', 1),
    (1, 'business:recharge', 1),
    (1, 'business:recharge:member-recharge', 1),
    (1, 'business:recharge:member-recharge:list', 1),
    (1, 'business:recharge:member-recharge:delete', 1),
    (1, 'business:recharge:integral-recharge', 1),
    (1, 'business:recharge:integral-recharge:list', 1),
    (1, 'business:recharge:integral-recharge:delete', 1),
    (1, 'business:call-record', 1),
    (1, 'business:call-record:list', 1),
    (1, 'business:call-record:delete', 1),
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
    (2, 'system:vendor', 1),
    (2, 'system:vendor:list', 1),
    (2, 'system:vendor:create', 1),
    (2, 'system:vendor:update', 1),
    (2, 'system:vendor:model', 1),
    (2, 'system:vendor:model:list', 1),
    (2, 'system:vendor:model:create', 1),
    (2, 'system:vendor:model:update', 1),
    (2, 'system:vendor:model:billing', 1),
    (2, 'system:vendor:model:billing:list', 1),
    (2, 'system:vendor:model:billing:create', 1),
    (2, 'system:vendor:model:billing:update', 1),
    (2, 'system:economy', 1),
    (2, 'system:economy:billing', 1),
    (2, 'system:economy:billing:list', 1),
    (2, 'system:economy:billing:create', 1),
    (2, 'system:economy:billing:update', 1),
    (2, 'system:economy:exchange-rate', 1),
    (2, 'system:economy:exchange-rate:list', 1),
    (2, 'system:economy:exchange-rate:create', 1),
    (2, 'system:economy:exchange-rate:update', 1),
    (2, 'system:economy:currency', 1),
    (2, 'system:economy:currency:list', 1),
    (2, 'system:economy:currency:create', 1),
    (2, 'system:economy:currency:update', 1),
    (2, 'system:operation-log', 1),
    (2, 'system:operation-log:list', 1),
    (2, 'system:dict', 1),
    (2, 'system:dict:member-type', 1),
    (2, 'system:dict:member-type:list', 1),
    (2, 'system:dict:member-type:create', 1),
    (2, 'system:dict:member-type:update', 1),
    (2, 'system:dict:model-billing-unit', 1),
    (2, 'system:dict:model-billing-unit:list', 1),
    (2, 'system:dict:model-billing-unit:create', 1),
    (2, 'system:dict:model-billing-unit:update', 1),
    (2, 'business', 1),
    (2, 'business:user', 1),
    (2, 'business:user:list', 1),
    (2, 'business:user:create', 1),
    (2, 'business:user:update', 1),
    (2, 'business:app', 1),
    (2, 'business:app:list', 1),
    (2, 'business:app:create', 1),
    (2, 'business:app:update', 1),
    (2, 'business:usage', 1),
    (2, 'business:usage:list', 1),
    (2, 'business:integral', 1),
    (2, 'business:integral:list', 1),
    (2, 'business:integral:update', 1),
    (2, 'business:member', 1),
    (2, 'business:member:list', 1),
    (2, 'business:member:update', 1),
    (2, 'business:recharge', 1),
    (2, 'business:recharge:member-recharge', 1),
    (2, 'business:recharge:member-recharge:list', 1),
    (2, 'business:recharge:integral-recharge', 1),
    (2, 'business:recharge:integral-recharge:list', 1),
    (2, 'business:call-record', 1),
    (2, 'business:call-record:list', 1),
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
    (3, 'system:vendor', 1),
    (3, 'system:vendor:list', 1),
    (3, 'system:vendor:model', 1),
    (3, 'system:vendor:model:list', 1),
    (3, 'system:vendor:model:billing', 1),
    (3, 'system:vendor:model:billing:list', 1),
    (3, 'system:economy', 1),
    (3, 'system:economy:billing', 1),
    (3, 'system:economy:billing:list', 1),
    (3, 'system:economy:exchange-rate', 1),
    (3, 'system:economy:exchange-rate:list', 1),
    (3, 'system:economy:currency', 1),
    (3, 'system:economy:currency:list', 1),
    (3, 'system:operation-log', 1),
    (3, 'system:operation-log:list', 1),
    (3, 'system:dict', 1),
    (3, 'system:dict:member-type', 1),
    (3, 'system:dict:member-type:list', 1),
    (3, 'system:dict:model-billing-unit', 1),
    (3, 'system:dict:model-billing-unit:list', 1),
    (3, 'business', 1),
    (3, 'business:user', 1),
    (3, 'business:user:list', 1),
    (3, 'business:app', 1),
    (3, 'business:app:list', 1),
    (3, 'business:usage', 1),
    (3, 'business:usage:list', 1),
    (3, 'business:integral', 1),
    (3, 'business:integral:list', 1),
    (3, 'business:member', 1),
    (3, 'business:member:list', 1),
    (3, 'business:recharge', 1),
    (3, 'business:recharge:member-recharge', 1),
    (3, 'business:recharge:member-recharge:list', 1),
    (3, 'business:recharge:integral-recharge', 1),
    (3, 'business:recharge:integral-recharge:list', 1),
    (3, 'business:call-record', 1),
    (3, 'business:call-record:list', 1),
    (1, 'system:economy:member-billing', 1),
    (1, 'system:economy:member-billing:list', 1),
    (1, 'system:economy:member-billing:create', 1),
    (1, 'system:economy:member-billing:update', 1),
    (1, 'system:economy:member-billing:delete', 1),
    (1, 'system:dict:model-type', 1),
    (1, 'system:dict:model-type:list', 1),
    (1, 'system:dict:model-type:create', 1),
    (1, 'system:dict:model-type:update', 1),
    (1, 'system:dict:model-type:delete', 1),
    (2, 'system:economy:member-billing', 1),
    (2, 'system:economy:member-billing:list', 1),
    (2, 'system:economy:member-billing:create', 1),
    (2, 'system:economy:member-billing:update', 1),
    (2, 'system:dict:model-type', 1),
    (2, 'system:dict:model-type:list', 1),
    (2, 'system:dict:model-type:create', 1),
    (2, 'system:dict:model-type:update', 1),
    (3, 'system:economy:member-billing', 1),
    (3, 'system:economy:member-billing:list', 1),
    (3, 'system:dict:model-type', 1),
    (3, 'system:dict:model-type:list', 1) ON DUPLICATE KEY
UPDATE `status` =
VALUES
    (`status`);

-- Role-permission bindings
-- Menus
INSERT INTO
    `t_sys_menu` (`id`, `parent_id`, `level`, `name`, `name_en`, `code`, `icon`, `permission`, `sort_order`, `visible`, `status`, `is_deleted`)
VALUES
    (1, 0, 1, '经济系统管理', 'Economy Management', 'system:economy', 'DollarOutlined', 'system:economy', 1, 1, 1, 0),
    (2, 1, 2, '计费管理', 'Billing', 'system:economy:billing:list', 'CalculatorOutlined', 'system:economy:billing:list', 1, 1, 1, 0),
    (3, 1, 2, '汇率管理', 'Exchange Rate', 'system:economy:exchange-rate:list', 'SwapOutlined', 'system:economy:exchange-rate:list', 2, 1, 1, 0),
    (4, 1, 2, '法币管理', 'Fiat Currency', 'system:economy:currency:list', 'MoneyOutlined', 'system:economy:currency:list', 3, 1, 1, 0),
    (7, 0, 1, '供应商', 'Vendor', 'system:vendor', 'ShopOutlined', 'system:vendor', 2, 1, 1, 0),
    (8, 7, 2, '供应商管理', 'Vendor Management', 'system:vendor:list', 'TeamOutlined', 'system:vendor:list', 1, 1, 1, 0),
    (9, 7, 2, '模型管理', 'Model Management', 'system:vendor:model:list', 'AppstoreOutlined', 'system:vendor:model:list', 2, 1, 1, 0),
    (33, 7, 2, '模型计费', 'Model Billing', 'system:vendor:model:billing:list', 'FileTextOutlined', 'system:vendor:model:billing:list', 3, 1, 1, 0),
    (10, 0, 1, '系统管理', 'System', 'system', 'SettingOutlined', 'system', 3, 1, 1, 0),
    (11, 10, 2, '用户管理', 'User', 'system:user:list', 'UserOutlined', 'system:user:list', 1, 1, 1, 0),
    (12, 10, 2, '角色管理', 'Role', 'system:role:list', 'TeamOutlined', 'system:role:list', 2, 1, 1, 0),
    (13, 10, 2, '权限管理', 'Permission', 'system:permission:list', 'SafetyOutlined', 'system:permission:list', 3, 1, 1, 0),
    (14, 10, 2, '菜单管理', 'Menu', 'system:menu:list', 'MenuOutlined', 'system:menu:list', 4, 1, 1, 0),
    (15, 10, 2, '部门管理', 'Department', 'system:dept:list', 'BuildingOutlined', 'system:dept:list', 5, 1, 1, 0),
    (16, 10, 2, '职务管理', 'Job Title', 'system:job:list', 'BriefcaseOutlined', 'system:job:list', 6, 1, 1, 0),
    (25, 10, 2, '操作日志', 'Operation Log', 'system:operation-log:list', 'FileTextOutlined', 'system:operation-log:list', 7, 1, 1, 0),
    (30, 10, 2, '字典管理', 'Dictionary', 'system:dict', 'FolderOpenOutlined', 'system:dict', 8, 1, 1, 0),
    (31, 30, 3, '会员类型字典', 'Member Type Dict', 'system:dict:member-type:list', 'CrownOutlined', 'system:dict:member-type:list', 1, 1, 1, 0),
    (32, 30, 3, '模型单位字典', 'Model Billing Unit Dict', 'system:dict:model-billing-unit:list', 'CalculatorOutlined', 'system:dict:model-billing-unit:list', 2, 1, 1, 0),
    (17, 0, 1, '业务系统管理', 'Service Management', 'business', 'CloudOutlined', 'business', 4, 1, 1, 0),
    (18, 17, 2, '业务用户管理', 'Service User', 'business:user:list', 'UserOutlined', 'business:user:list', 1, 1, 1, 0),
    (19, 17, 2, '用量统计', 'Usage Statistics', 'business:usage:list', 'BarChartOutlined', 'business:usage:list', 2, 1, 1, 0),
    (20, 17, 2, '积分管理', 'Integral Management', 'business:integral:list', 'DollarOutlined', 'business:integral:list', 3, 1, 1, 0),
    (21, 17, 2, '会员管理', 'Member Management', 'business:member:list', 'CrownOutlined', 'business:member:list', 4, 1, 1, 0),
    (22, 17, 2, '应用管理', 'App Management', 'business:app:list', 'AppstoreOutlined', 'business:app:list', 5, 1, 1, 0),
    (26, 17, 2, '充值记录', 'Recharge Record', 'business:recharge', 'MoneyOutlined', 'business:recharge', 6, 1, 1, 0),
    (27, 26, 3, '会员充值记录', 'Member Recharge', 'business:recharge:member-recharge:list', 'CrownOutlined', 'business:recharge:member-recharge:list', 1, 1, 1, 0),
    (28, 26, 3, '积分充值记录', 'Integral Recharge', 'business:recharge:integral-recharge:list', 'DollarOutlined', 'business:recharge:integral-recharge:list', 2, 1, 1, 0),
    (29, 17, 2, '调用记录', 'Call Record', 'business:call-record:list', 'BarChartOutlined', 'business:call-record:list', 7, 1, 1, 0) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);

-- Add dashboard menus
INSERT INTO
    `t_sys_menu` (`id`, `parent_id`, `level`, `name`, `name_en`, `code`, `icon`, `permission`, `sort_order`, `visible`, `status`, `is_deleted`)
VALUES
    (36, 0, 1, '数据大盘', 'Dashboard', 'dashboard', 'BarChartOutlined', 'dashboard', 5, 1, 1, 0),
    (37, 36, 2, '实时监控大盘', 'Real-time Monitor', 'dashboard:monitor:list', 'DashboardOutlined', 'dashboard:monitor:list', 1, 1, 1, 0),
    (38, 36, 2, '经营报表', 'Business Report', 'dashboard:report:list', 'FileTextOutlined', 'dashboard:report:list', 2, 1, 1, 0),
    (39, 36, 2, '收入分析', 'Revenue Analysis', 'dashboard:revenue:list', 'DollarOutlined', 'dashboard:revenue:list', 3, 1, 1, 0),
    (40, 36, 2, '成本监控', 'Cost Monitor', 'dashboard:cost:list', 'MoneyOutlined', 'dashboard:cost:list', 4, 1, 1, 0),
    (41, 36, 2, '模型效能分析', 'Model Efficiency', 'dashboard:model:list', 'BarChartThreeOutlined', 'dashboard:model:list', 5, 1, 1, 0),
    (42, 36, 2, '用户价值分析', 'User Value', 'dashboard:user:list', 'UserOutlined', 'dashboard:user:list', 6, 1, 1, 0) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);

-- Top-level menu order: dashboard first
UPDATE `t_sys_menu`
SET
    `sort_order` = 1
WHERE
    `code` = 'dashboard';

UPDATE `t_sys_menu`
SET
    `sort_order` = 2
WHERE
    `code` = 'system:economy';

UPDATE `t_sys_menu`
SET
    `sort_order` = 3
WHERE
    `code` = 'system:vendor';

UPDATE `t_sys_menu`
SET
    `sort_order` = 4
WHERE
    `code` = 'system';

UPDATE `t_sys_menu`
SET
    `sort_order` = 5
WHERE
    `code` = 'business';

-- ============================================================
-- Model type dictionary table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_dict_model_type` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `code` VARCHAR(64) NOT NULL COMMENT 'Model type code',
        `name` VARCHAR(64) NOT NULL COMMENT 'Model type name (Chinese)',
        `name_en` VARCHAR(64) NOT NULL COMMENT 'Model type name (English)',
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
        KEY `idx_is_deleted` (`is_deleted`),
        KEY `idx_sort_order` (`sort_order`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'Model type dictionary';

INSERT INTO
    `t_sys_dict_model_type` (`id`, `code`, `name`, `name_en`, `description`, `description_en`, `sort_order`, `status`, `is_deleted`)
VALUES
    (1, 'chat', '对话', 'Chat', '文本对话模型', 'Text conversation models', 1, 1, 0),
    (2, 'image', '图片', 'Image', '图像生成模型', 'Image generation models', 2, 1, 0),
    (3, 'audio', '音频', 'Audio', '音频处理模型', 'Audio processing models', 3, 1, 0),
    (4, 'video', '视频', 'Video', '视频生成模型', 'Video generation models', 4, 1, 0) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);

-- ============================================================
-- Member billing table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_sys_member_billing` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `member_type_id` BIGINT UNSIGNED NOT NULL COMMENT 'Member type id (t_sys_dict_member_type.id)',
        `member_type_code` VARCHAR(64) NOT NULL COMMENT 'Member type code',
        `currency_code` VARCHAR(8) NOT NULL COMMENT 'Currency code',
        `price` DECIMAL(16, 8) NOT NULL DEFAULT 0.00000000 COMMENT 'Price',
        `credit_amount` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Credit amount',
        `sort_order` INT NOT NULL DEFAULT 0 COMMENT 'Display sort order',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        KEY `idx_member_type_id` (`member_type_id`),
        KEY `idx_member_type_code` (`member_type_code`),
        KEY `idx_currency_code` (`currency_code`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`),
        KEY `idx_sort_order` (`sort_order`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'Member billing table';

-- ============================================================
-- Permission codes: member billing + model type dict
-- ============================================================
INSERT INTO
    `t_sys_permission_code` (`id`, `code`, `name`, `name_en`, `module`, `type`, `description`, `description_en`, `sort_order`, `status`, `is_deleted`)
VALUES
    (106, 'system:economy:member-billing', '会员计费', 'Member Billing', 'system', 'menu', '会员计费管理', 'Member billing management', 4, 1, 0),
    (107, 'system:economy:member-billing:list', '会员计费列表', 'Member Billing List', 'system', 'api', '查询会员计费', 'Query member billing', 1, 1, 0),
    (108, 'system:economy:member-billing:create', '创建会员计费', 'Create Member Billing', 'system', 'api', '创建会员计费', 'Create member billing', 2, 1, 0),
    (109, 'system:economy:member-billing:update', '更新会员计费', 'Update Member Billing', 'system', 'api', '更新会员计费', 'Update member billing', 3, 1, 0),
    (110, 'system:economy:member-billing:delete', '删除会员计费', 'Delete Member Billing', 'system', 'api', '删除会员计费', 'Delete member billing', 4, 1, 0),
    (111, 'system:dict:model-type', '模型类型字典', 'Model Type Dict', 'system', 'menu', '模型类型字典管理', 'Model type dictionary', 3, 1, 0),
    (112, 'system:dict:model-type:list', '模型类型列表', 'Model Type List', 'system', 'api', '查询模型类型', 'Query model types', 1, 1, 0),
    (113, 'system:dict:model-type:create', '创建模型类型', 'Create Model Type', 'system', 'api', '创建模型类型', 'Create model type', 2, 1, 0),
    (114, 'system:dict:model-type:update', '更新模型类型', 'Update Model Type', 'system', 'api', '更新模型类型', 'Update model type', 3, 1, 0),
    (115, 'system:dict:model-type:delete', '删除模型类型', 'Delete Model Type', 'system', 'api', '删除模型类型', 'Delete model type', 4, 1, 0) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);

-- ============================================================
-- Menus: rename billing + insert member billing / model type dict
-- ============================================================
UPDATE `t_sys_menu`
SET
    `name` = '模型计费管理',
    `name_en` = 'Model Billing'
WHERE
    `code` = 'system:economy:billing:list';

INSERT INTO
    `t_sys_menu` (`id`, `parent_id`, `level`, `name`, `name_en`, `code`, `icon`, `permission`, `sort_order`, `visible`, `status`, `is_deleted`)
VALUES
    (34, 1, 2, '会员计费管理', 'Member Billing', 'system:economy:member-billing:list', 'MoneyOutlined', 'system:economy:member-billing:list', 2, 1, 1, 0),
    (35, 30, 3, '模型类型字典', 'Model Type Dict', 'system:dict:model-type:list', 'AppstoreOutlined', 'system:dict:model-type:list', 3, 1, 1, 0) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);

UPDATE `t_sys_menu`
SET
    `sort_order` = 1
WHERE
    `code` = 'system:economy:billing:list';

UPDATE `t_sys_menu`
SET
    `sort_order` = 2
WHERE
    `code` = 'system:economy:member-billing:list';

UPDATE `t_sys_menu`
SET
    `sort_order` = 3
WHERE
    `code` = 'system:economy:exchange-rate:list';

UPDATE `t_sys_menu`
SET
    `sort_order` = 4
WHERE
    `code` = 'system:economy:currency:list';

UPDATE `t_sys_menu`
SET
    `sort_order` = 1
WHERE
    `code` = 'system:dict:member-type:list';

UPDATE `t_sys_menu`
SET
    `sort_order` = 2
WHERE
    `code` = 'system:dict:model-billing-unit:list';

UPDATE `t_sys_menu`
SET
    `sort_order` = 3
WHERE
    `code` = 'system:dict:model-type:list';

-- ============================================================
-- Reorder business menus
-- ============================================================
UPDATE `t_sys_menu`
SET
    `sort_order` = 1
WHERE
    `code` = 'business:user:list';

UPDATE `t_sys_menu`
SET
    `sort_order` = 2
WHERE
    `code` = 'business:usage:list';

UPDATE `t_sys_menu`
SET
    `sort_order` = 3
WHERE
    `code` = 'business:call-record:list';

UPDATE `t_sys_menu`
SET
    `sort_order` = 4
WHERE
    `code` = 'business:recharge';

UPDATE `t_sys_menu`
SET
    `sort_order` = 5
WHERE
    `code` = 'business:integral:list';

UPDATE `t_sys_menu`
SET
    `sort_order` = 6
WHERE
    `code` = 'business:member:list';

UPDATE `t_sys_menu`
SET
    `sort_order` = 7
WHERE
    `code` = 'business:app:list';

-- ============================================================
-- Reorder economy menus (insert working model at end)
-- ============================================================
UPDATE `t_sys_menu`
SET
    `sort_order` = 1
WHERE
    `code` = 'system:economy:billing:list';

UPDATE `t_sys_menu`
SET
    `sort_order` = 2
WHERE
    `code` = 'system:economy:member-billing:list';

UPDATE `t_sys_menu`
SET
    `sort_order` = 3
WHERE
    `code` = 'system:economy:exchange-rate:list';

UPDATE `t_sys_menu`
SET
    `sort_order` = 4
WHERE
    `code` = 'system:economy:currency:list';

UPDATE `t_sys_menu`
SET
    `sort_order` = 5
WHERE
    `code` = 'system:economy:working-model:list';

-- ============================================================
-- Role-permission bindings for new permissions
-- ============================================================