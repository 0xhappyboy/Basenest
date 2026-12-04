CREATE DATABASE IF NOT EXISTS `basenest-service` DEFAULT CHARACTER
SET
    utf8mb4 DEFAULT COLLATE utf8mb4_general_ci;

USE `basenest-service`;

-- ============================================================
-- App registry (main)
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_app_info` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `app_key` VARCHAR(64) NOT NULL COMMENT 'Application unique key',
        `code` VARCHAR(64) NOT NULL COMMENT 'Application unique code',
        `name` VARCHAR(128) NOT NULL COMMENT 'Application display name',
        `name_en` VARCHAR(128) DEFAULT NULL COMMENT 'Application display name (English)',
        `description` VARCHAR(512) DEFAULT NULL COMMENT 'Application description',
        `description_en` VARCHAR(512) DEFAULT NULL COMMENT 'Application description (English)',
        `platform` VARCHAR(32) NOT NULL DEFAULT 'unknown' COMMENT 'Platform',
        `app_type` VARCHAR(32) NOT NULL DEFAULT 'desktop' COMMENT 'Type',
        `runtime` VARCHAR(32) DEFAULT NULL COMMENT 'Runtime',
        `bundle_id` VARCHAR(128) DEFAULT NULL COMMENT 'Bundle id',
        `icon_url` VARCHAR(512) DEFAULT NULL COMMENT 'Application icon URL',
        `base_url` VARCHAR(512) DEFAULT NULL COMMENT 'Base API URL',
        `callback_url` VARCHAR(512) DEFAULT NULL COMMENT 'Callback URL',
        `app_secret` VARCHAR(255) DEFAULT NULL COMMENT 'Client secret',
        `config_json` JSON DEFAULT NULL COMMENT 'Extra config',
        `owner_user_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Owner user id',
        `owner_tenant_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Owner tenant id',
        `category` VARCHAR(32) DEFAULT NULL COMMENT 'Category',
        `sort_order` INT NOT NULL DEFAULT 0 COMMENT 'Display sort order',
        `is_public` TINYINT NOT NULL DEFAULT 0 COMMENT 'Visible to all tenants',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_app_key` (`app_key`),
        UNIQUE KEY `uk_code` (`code`),
        KEY `idx_platform` (`platform`),
        KEY `idx_app_type` (`app_type`),
        KEY `idx_owner` (`owner_tenant_id`, `owner_user_id`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`),
        KEY `idx_create_time` (`create_time`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'Application registry';

-- ============================================================
-- App release
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_app_release` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `app_id` BIGINT UNSIGNED NOT NULL COMMENT 'App id',
        `platform` VARCHAR(32) NOT NULL COMMENT 'Platform',
        `arch` VARCHAR(32) DEFAULT NULL COMMENT 'Architecture',
        `version` VARCHAR(32) NOT NULL COMMENT 'Version',
        `release_channel` VARCHAR(16) NOT NULL DEFAULT 'stable' COMMENT 'Channel',
        `min_supported_version` VARCHAR(32) DEFAULT NULL COMMENT 'Minimum supported version',
        `force_update` TINYINT NOT NULL DEFAULT 0 COMMENT 'Force update',
        `package_url` VARCHAR(512) DEFAULT NULL COMMENT 'Download URL',
        `package_hash` VARCHAR(128) DEFAULT NULL COMMENT 'Package checksum',
        `package_size` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Package size',
        `release_notes` TEXT DEFAULT NULL COMMENT 'Release notes',
        `release_notes_en` TEXT DEFAULT NULL COMMENT 'Release notes (English)',
        `is_latest` TINYINT NOT NULL DEFAULT 0 COMMENT 'Is latest',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `release_time` DATETIME DEFAULT NULL COMMENT 'Release time',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_app_platform_arch_version_channel` (`app_id`, `platform`, `arch`, `version`, `release_channel`),
        KEY `idx_app_latest` (`app_id`, `platform`, `release_channel`, `is_latest`),
        KEY `idx_release_time` (`release_time`),
        KEY `idx_status` (`status`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'App release table';

-- ============================================================
-- App machine
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_app_machine` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `app_id` BIGINT UNSIGNED NOT NULL COMMENT 'App id',
        `user_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'User id',
        `tenant_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Tenant id',
        `machine_key` VARCHAR(128) NOT NULL COMMENT 'Machine fingerprint',
        `machine_name` VARCHAR(128) DEFAULT NULL COMMENT 'Machine name',
        `os_name` VARCHAR(32) DEFAULT NULL COMMENT 'OS name',
        `os_version` VARCHAR(64) DEFAULT NULL COMMENT 'OS version',
        `os_arch` VARCHAR(32) DEFAULT NULL COMMENT 'OS architecture',
        `kernel_version` VARCHAR(128) DEFAULT NULL COMMENT 'Kernel version',
        `cpu_model` VARCHAR(128) DEFAULT NULL COMMENT 'CPU model',
        `cpu_cores` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'CPU cores',
        `cpu_freq_mhz` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'CPU frequency',
        `memory_total` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Total memory',
        `disk_total` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Total disk',
        `disk_free` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Free disk',
        `gpu_model` VARCHAR(128) DEFAULT NULL COMMENT 'GPU model',
        `screen_resolution` VARCHAR(32) DEFAULT NULL COMMENT 'Screen resolution',
        `screen_scale` DECIMAL(4, 2) DEFAULT NULL COMMENT 'Screen scale',
        `hostname` VARCHAR(128) DEFAULT NULL COMMENT 'Hostname',
        `mac_address` VARCHAR(64) DEFAULT NULL COMMENT 'MAC address',
        `ip_local` VARCHAR(64) DEFAULT NULL COMMENT 'Local IP',
        `ip_public` VARCHAR(64) DEFAULT NULL COMMENT 'Public IP',
        `timezone` VARCHAR(64) DEFAULT NULL COMMENT 'Timezone',
        `language` VARCHAR(16) DEFAULT NULL COMMENT 'Language',
        `app_version` VARCHAR(32) DEFAULT NULL COMMENT 'App version',
        `runtime_version` VARCHAR(64) DEFAULT NULL COMMENT 'Runtime version',
        `install_path` VARCHAR(512) DEFAULT NULL COMMENT 'Install path',
        `is_virtual` TINYINT NOT NULL DEFAULT 0 COMMENT 'Is virtual machine',
        `extra_json` JSON DEFAULT NULL COMMENT 'Extra info',
        `first_seen_time` DATETIME DEFAULT NULL COMMENT 'First seen time',
        `last_seen_time` DATETIME DEFAULT NULL COMMENT 'Last seen time',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_app_machine` (`app_id`, `machine_key`),
        KEY `idx_user_id` (`user_id`),
        KEY `idx_tenant_id` (`tenant_id`),
        KEY `idx_os` (`os_name`, `os_version`),
        KEY `idx_last_seen_time` (`last_seen_time`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'App machine environment';

-- ============================================================
-- User table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_user_info` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `username` VARCHAR(64) NOT NULL COMMENT 'Username',
        `password` VARCHAR(255) NOT NULL COMMENT 'Password',
        `nickname` VARCHAR(64) DEFAULT NULL COMMENT 'Nickname',
        `nickname_en` VARCHAR(64) DEFAULT NULL COMMENT 'Nickname (English)',
        `email` VARCHAR(128) DEFAULT NULL COMMENT 'Email',
        `phone` VARCHAR(20) DEFAULT NULL COMMENT 'Phone number',
        `avatar` VARCHAR(512) DEFAULT NULL COMMENT 'Avatar URL',
        `wallpaper` VARCHAR(512) DEFAULT NULL COMMENT 'Wallpaper URL',
        `gender` TINYINT NOT NULL DEFAULT 0 COMMENT 'Gender',
        `birthday` DATE DEFAULT NULL COMMENT 'Birthday',
        `signature` VARCHAR(255) DEFAULT NULL COMMENT 'Signature',
        `signature_en` VARCHAR(255) DEFAULT NULL COMMENT 'Signature (English)',
        `real_name` VARCHAR(64) DEFAULT NULL COMMENT 'Real name',
        `id_card_no` VARCHAR(64) DEFAULT NULL COMMENT 'ID card number',
        `country` VARCHAR(64) DEFAULT NULL COMMENT 'Country',
        `province` VARCHAR(64) DEFAULT NULL COMMENT 'Province',
        `city` VARCHAR(64) DEFAULT NULL COMMENT 'City',
        `address` VARCHAR(255) DEFAULT NULL COMMENT 'Address',
        `language` VARCHAR(16) NOT NULL DEFAULT 'zh-CN' COMMENT 'Language',
        `timezone` VARCHAR(64) NOT NULL DEFAULT 'Asia/Shanghai' COMMENT 'Timezone',
        `source` VARCHAR(32) DEFAULT NULL COMMENT 'Registration source',
        `email_verified` TINYINT NOT NULL DEFAULT 0 COMMENT 'Email verified',
        `phone_verified` TINYINT NOT NULL DEFAULT 0 COMMENT 'Phone verified',
        `last_login_time` DATETIME DEFAULT NULL COMMENT 'Last login time',
        `last_login_ip` VARCHAR(64) DEFAULT NULL COMMENT 'Last login IP',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_username` (`username`),
        UNIQUE KEY `uk_email` (`email`),
        UNIQUE KEY `uk_phone` (`phone`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`),
        KEY `idx_create_time` (`create_time`),
        KEY `idx_last_login_time` (`last_login_time`),
        KEY `idx_source` (`source`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'User table';

-- ============================================================
-- User login token table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_user_login` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `user_id` BIGINT UNSIGNED NOT NULL COMMENT 'User id',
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
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'User login token table';

-- ============================================================
-- Tenant table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_tenant_info` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `name` VARCHAR(128) NOT NULL COMMENT 'Tenant name',
        `name_en` VARCHAR(128) DEFAULT NULL COMMENT 'Tenant name (English)',
        `code` VARCHAR(64) NOT NULL COMMENT 'Tenant unique code',
        `contact` VARCHAR(64) DEFAULT NULL COMMENT 'Contact person',
        `phone` VARCHAR(20) DEFAULT NULL COMMENT 'Contact phone',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `plan_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Current plan id',
        `expire_time` DATETIME DEFAULT NULL COMMENT 'Expire time',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_code` (`code`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`),
        KEY `idx_expire_time` (`expire_time`),
        KEY `idx_create_time` (`create_time`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'Tenant table';

-- ============================================================
-- Tenant-User relation table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_tenant_user` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `tenant_id` BIGINT UNSIGNED NOT NULL COMMENT 'Tenant id',
        `user_id` BIGINT UNSIGNED NOT NULL COMMENT 'User id',
        `is_owner` TINYINT NOT NULL DEFAULT 0 COMMENT 'Is tenant owner',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_tenant_user` (`tenant_id`, `user_id`),
        KEY `idx_user_id` (`user_id`),
        KEY `idx_tenant_owner` (`tenant_id`, `is_owner`),
        KEY `idx_tenant_status` (`tenant_id`, `status`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'Tenant-user relation';

-- ============================================================
-- User role table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_user_role_info` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `tenant_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Tenant id',
        `name` VARCHAR(64) NOT NULL COMMENT 'Role name',
        `name_en` VARCHAR(64) DEFAULT NULL COMMENT 'Role name (English)',
        `code` VARCHAR(64) NOT NULL COMMENT 'Role code',
        `description` VARCHAR(255) DEFAULT NULL COMMENT 'Role description',
        `description_en` VARCHAR(255) DEFAULT NULL COMMENT 'Role description (English)',
        `is_system` TINYINT NOT NULL DEFAULT 0 COMMENT 'Is system role',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_tenant_code` (`tenant_id`, `code`),
        KEY `idx_tenant_id` (`tenant_id`),
        KEY `idx_tenant_status` (`tenant_id`, `status`),
        KEY `idx_is_system` (`is_system`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'User role table';

-- ============================================================
-- User role relation table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_user_role_relation` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `tenant_id` BIGINT UNSIGNED NOT NULL COMMENT 'Tenant id',
        `user_id` BIGINT UNSIGNED NOT NULL COMMENT 'User id',
        `role_id` BIGINT UNSIGNED NOT NULL COMMENT 'Role id',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_tenant_user_role` (`tenant_id`, `user_id`, `role_id`),
        KEY `idx_user_id` (`user_id`),
        KEY `idx_role_id` (`role_id`),
        KEY `idx_tenant_user_status` (`tenant_id`, `user_id`, `status`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'User role relation';

-- ============================================================
-- User LLM usage table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_user_llm_usage` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `user_id` BIGINT UNSIGNED NOT NULL COMMENT 'User id',
        `tenant_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Tenant id',
        `application_id` BIGINT UNSIGNED NOT NULL COMMENT 'Application id',
        `kind` VARCHAR(16) NOT NULL DEFAULT 'chat' COMMENT 'Model kind',
        `provider_code` VARCHAR(64) NOT NULL COMMENT 'Provider code',
        `model_id` VARCHAR(128) NOT NULL COMMENT 'Model id',
        `tokens` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Token count',
        `usage_type` VARCHAR(16) DEFAULT NULL COMMENT 'Token direction',
        `duration_ms` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Duration',
        `success` TINYINT NOT NULL DEFAULT 1 COMMENT 'Success',
        `request_id` VARCHAR(64) DEFAULT NULL COMMENT 'Request id',
        `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Call time',
        PRIMARY KEY (`id`),
        KEY `idx_user_time` (`user_id`, `created_at`),
        KEY `idx_tenant_time` (`tenant_id`, `created_at`),
        KEY `idx_application_id` (`application_id`),
        KEY `idx_kind_time` (`kind`, `created_at`),
        KEY `idx_provider_model` (`provider_code`, `model_id`),
        KEY `idx_usage_type` (`usage_type`),
        KEY `idx_created_at` (`created_at`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'User LLM usage';

-- ============================================================
-- User LLM integral table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_user_llm_integral` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `user_id` BIGINT UNSIGNED NOT NULL COMMENT 'User id',
        `tenant_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Tenant id',
        `integral` BIGINT NOT NULL DEFAULT 0 COMMENT 'Current integral',
        `total_recharge` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Total recharge',
        `total_consume` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Total consume',
        `first_recharge_time` DATETIME DEFAULT NULL COMMENT 'First recharge time',
        `last_recharge_time` DATETIME DEFAULT NULL COMMENT 'Last recharge time',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_user_id` (`user_id`),
        KEY `idx_tenant_id` (`tenant_id`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`),
        KEY `idx_update_time` (`update_time`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'User LLM integral';

-- ============================================================
-- User member table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_user_member` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `user_id` BIGINT UNSIGNED NOT NULL COMMENT 'User id',
        `tenant_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Tenant id',
        `expire_at` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Membership expiry time',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_user_id` (`user_id`),
        KEY `idx_tenant_id` (`tenant_id`),
        KEY `idx_expire_at` (`expire_at`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'User member';

-- ============================================================
-- User member recharge record table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_user_member_recharge_record` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `record_no` VARCHAR(64) NOT NULL COMMENT 'Record number',
        `user_id` BIGINT UNSIGNED NOT NULL COMMENT 'User id',
        `tenant_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Tenant id',
        `member_type_id` BIGINT UNSIGNED NOT NULL COMMENT 'Member type id (t_sys_dict_member_type.id)',
        `duration_days` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Recharge duration in days',
        `amount` DECIMAL(16, 8) NOT NULL DEFAULT 0.00000000 COMMENT 'Recharge amount',
        `currency` VARCHAR(8) NOT NULL DEFAULT 'USD' COMMENT 'Currency',
        `payment_method` VARCHAR(32) DEFAULT NULL COMMENT 'Payment method',
        `transaction_id` VARCHAR(128) DEFAULT NULL COMMENT 'Third-party transaction id',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-pending 1-success 2-failed',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_record_no` (`record_no`),
        KEY `idx_user_time` (`user_id`, `create_time`),
        KEY `idx_tenant_time` (`tenant_id`, `create_time`),
        KEY `idx_member_type_id` (`member_type_id`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`),
        KEY `idx_create_time` (`create_time`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'User member recharge record';

-- ============================================================
-- User integral recharge record table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_user_integral_recharge_record` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `record_no` VARCHAR(64) NOT NULL COMMENT 'Record number',
        `user_id` BIGINT UNSIGNED NOT NULL COMMENT 'User id',
        `tenant_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Tenant id',
        `integral` BIGINT NOT NULL DEFAULT 0 COMMENT 'Recharged integral',
        `amount` DECIMAL(16, 8) NOT NULL DEFAULT 0.00000000 COMMENT 'Recharge amount',
        `currency` VARCHAR(8) NOT NULL DEFAULT 'USD' COMMENT 'Currency',
        `payment_method` VARCHAR(32) DEFAULT NULL COMMENT 'Payment method',
        `transaction_id` VARCHAR(128) DEFAULT NULL COMMENT 'Third-party transaction id',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-pending 1-success 2-failed',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_record_no` (`record_no`),
        KEY `idx_user_time` (`user_id`, `create_time`),
        KEY `idx_tenant_time` (`tenant_id`, `create_time`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`),
        KEY `idx_create_time` (`create_time`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'User integral recharge record';

-- ============================================================
-- Service model call record table
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_service_model_call_record` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `user_id` BIGINT UNSIGNED NOT NULL COMMENT 'User id',
        `tenant_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Tenant id',
        `application_id` BIGINT UNSIGNED NOT NULL COMMENT 'Application id',
        `vendor_id` BIGINT UNSIGNED NOT NULL COMMENT 'Vendor id',
        `model_id` BIGINT UNSIGNED NOT NULL COMMENT 'Model id',
        `modality` VARCHAR(16) NOT NULL DEFAULT 'chat' COMMENT 'Model kind',
        `billing_unit` VARCHAR(16) NOT NULL DEFAULT 'k_token' COMMENT 'Billing unit',
        `usage_value` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Usage value in billing unit',
        `unit_price_usd` DECIMAL(16, 8) NOT NULL DEFAULT 0.00000000 COMMENT 'Unit price at call time',
        `total_cost_usd` DECIMAL(16, 8) NOT NULL DEFAULT 0.00000000 COMMENT 'Total cost in USD',
        `credit_cost` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Credit consumed',
        `success` TINYINT NOT NULL DEFAULT 1 COMMENT 'Success',
        `request_id` VARCHAR(64) DEFAULT NULL COMMENT 'Request id',
        `call_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Call time',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        KEY `idx_user_time` (`user_id`, `call_time`),
        KEY `idx_tenant_time` (`tenant_id`, `call_time`),
        KEY `idx_application_id` (`application_id`),
        KEY `idx_vendor_model` (`vendor_id`, `model_id`),
        KEY `idx_modality` (`modality`),
        KEY `idx_call_time` (`call_time`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'Service model call record';

-- ============================================================
-- Initialization data
-- ============================================================
INSERT INTO
    `t_tenant_info` (`id`, `name`, `name_en`, `code`, `contact`, `phone`, `status`, `plan_id`, `expire_time`, `is_deleted`)
VALUES
    (1, '默认租户', 'Default Tenant', 'default', 'admin', '13800000000', 1, 0, NULL, 0) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);

INSERT INTO
    `t_user_role_info` (`id`, `tenant_id`, `name`, `name_en`, `code`, `description`, `description_en`, `is_system`, `status`)
VALUES
    (1, 0, '超级管理员', 'Super Admin', 'SUPER_ADMIN', '平台超级管理员', 'Platform super administrator', 1, 1),
    (2, 0, '租户管理员', 'Tenant Admin', 'TENANT_ADMIN', '租户管理员', 'Tenant administrator', 1, 1),
    (3, 0, '租户用户', 'Tenant User', 'TENANT_USER', '普通租户成员', 'Normal tenant member', 1, 1) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);

INSERT INTO
    `t_user_member_recharge_record` (`id`, `record_no`, `user_id`, `tenant_id`, `member_type_id`, `duration_days`, `amount`, `currency`, `payment_method`, `transaction_id`, `status`, `is_deleted`)
VALUES
    (1, 'MRC-20250101-000001', 1, 0, 2, 30, 9.99000000, 'USD', 'stripe', 'txn_001', 1, 0),
    (2, 'MRC-20250101-000002', 1, 0, 4, 365, 99.99000000, 'USD', 'stripe', 'txn_002', 1, 0) ON DUPLICATE KEY
UPDATE `record_no` =
VALUES
    (`record_no`);

INSERT INTO
    `t_user_integral_recharge_record` (`id`, `record_no`, `user_id`, `tenant_id`, `integral`, `amount`, `currency`, `payment_method`, `transaction_id`, `status`, `is_deleted`)
VALUES
    (1, 'IRC-20250101-000001', 1, 0, 1000, 10.00000000, 'USD', 'stripe', 'txn_101', 1, 0),
    (2, 'IRC-20250101-000002', 1, 0, 5000, 45.00000000, 'USD', 'stripe', 'txn_102', 1, 0) ON DUPLICATE KEY
UPDATE `record_no` =
VALUES
    (`record_no`);

INSERT INTO
    `t_service_model_call_record` (`id`, `user_id`, `tenant_id`, `application_id`, `vendor_id`, `model_id`, `modality`, `billing_unit`, `usage_value`, `unit_price_usd`, `total_cost_usd`, `credit_cost`, `success`, `request_id`, `call_time`, `status`, `is_deleted`)
VALUES
    (1, 1, 0, 1, 1, 1, 'chat', 'k_token', 12, 0.00500000, 0.06000000, 12, 1, 'req-001', '2025-01-01 10:00:00', 1, 0),
    (2, 1, 0, 1, 23, 15, 'video', 'second', 10, 0.09000000, 0.90000000, 10, 1, 'req-002', '2025-01-01 10:05:00', 1, 0),
    (3, 1, 0, 1, 34, 29, 'image', 'image', 3, 0.04000000, 0.12000000, 3, 1, 'req-003', '2025-01-01 10:10:00', 1, 0),
    (4, 1, 0, 1, 40, 35, 'audio', 'second', 30, 0.00010000, 0.00300000, 30, 1, 'req-004', '2025-01-01 10:15:00', 1, 0) ON DUPLICATE KEY
UPDATE `usage_value` =
VALUES
    (`usage_value`);