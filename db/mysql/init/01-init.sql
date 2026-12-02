CREATE DATABASE IF NOT EXISTS `basenest-service` DEFAULT CHARACTER
SET
    utf8mb4 DEFAULT COLLATE utf8mb4_general_ci;

USE `basenest-service`;

-- ============================================================
-- App registry (main)
-- One row = one logical application. Version / package / download
-- info lives in t_app_release; runtime machine info lives in
-- t_app_machine. No foreign keys, consistent with the schema.
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_app_info` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `app_key` VARCHAR(64) NOT NULL COMMENT 'Application unique key, used by clients to identify themselves',
        `code` VARCHAR(64) NOT NULL COMMENT 'Application unique code, e.g. desktop-pro / mobile-ios',
        `name` VARCHAR(128) NOT NULL COMMENT 'Application display name',
        `name_en` VARCHAR(128) DEFAULT NULL COMMENT 'Application display name (English)',
        `description` VARCHAR(512) DEFAULT NULL COMMENT 'Application description',
        `description_en` VARCHAR(512) DEFAULT NULL COMMENT 'Application description (English)',
        `platform` VARCHAR(32) NOT NULL DEFAULT 'unknown' COMMENT 'Platform: windows / macos / linux / ios / android / web / cloud / mini_program / unknown',
        `app_type` VARCHAR(32) NOT NULL DEFAULT 'desktop' COMMENT 'Type: desktop / mobile / web / cloud / mini_program / service / plugin',
        `runtime` VARCHAR(32) DEFAULT NULL COMMENT 'Runtime: tauri / electron / native / flutter / react_native / browser / jvm / other',
        `bundle_id` VARCHAR(128) DEFAULT NULL COMMENT 'Bundle id / package name',
        `icon_url` VARCHAR(512) DEFAULT NULL COMMENT 'Application icon URL',
        `base_url` VARCHAR(512) DEFAULT NULL COMMENT 'Base API URL, NULL = default',
        `callback_url` VARCHAR(512) DEFAULT NULL COMMENT 'Callback / redirect URL',
        `app_secret` VARCHAR(255) DEFAULT NULL COMMENT 'Client secret (encrypted)',
        `config_json` JSON DEFAULT NULL COMMENT 'Extra app-specific config',
        `owner_user_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Owner user id, 0 = platform',
        `owner_tenant_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Owner tenant id, 0 = platform public',
        `category` VARCHAR(32) DEFAULT NULL COMMENT 'Category, e.g. tool / game / internal',
        `sort_order` INT NOT NULL DEFAULT 0 COMMENT 'Display sort order',
        `is_public` TINYINT NOT NULL DEFAULT 0 COMMENT 'Visible to all tenants: 0-no 1-yes',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-disabled 1-enabled',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete: 0-no 1-yes',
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
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'Application registry (main)';

-- ============================================================
-- App release
-- One row = one release/package of an application for a given
-- platform + arch + channel + version. Holds download link and
-- package metadata. Version history and multi-platform packages
-- are all rows here.
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_app_release` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `app_id` BIGINT UNSIGNED NOT NULL COMMENT 'App id (t_app_info.id)',
        `platform` VARCHAR(32) NOT NULL COMMENT 'Platform: windows / macos / linux / ios / android / web',
        `arch` VARCHAR(32) DEFAULT NULL COMMENT 'Architecture: x64 / arm64 / x86 / universal, NULL = any',
        `version` VARCHAR(32) NOT NULL COMMENT 'Version, e.g. 1.4.2',
        `release_channel` VARCHAR(16) NOT NULL DEFAULT 'stable' COMMENT 'Channel: stable / beta / canary / dev',
        `min_supported_version` VARCHAR(32) DEFAULT NULL COMMENT 'Minimum client version still allowed',
        `force_update` TINYINT NOT NULL DEFAULT 0 COMMENT 'Force update to this version: 0-no 1-yes',
        `package_url` VARCHAR(512) DEFAULT NULL COMMENT 'Download / package URL',
        `package_hash` VARCHAR(128) DEFAULT NULL COMMENT 'Package checksum (sha256)',
        `package_size` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Package size in bytes, 0 = unknown',
        `release_notes` TEXT DEFAULT NULL COMMENT 'Release notes',
        `release_notes_en` TEXT DEFAULT NULL COMMENT 'Release notes (English)',
        `is_latest` TINYINT NOT NULL DEFAULT 0 COMMENT 'Is latest for this app+platform+arch+channel',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-disabled 1-enabled',
        `release_time` DATETIME DEFAULT NULL COMMENT 'Release time',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_app_platform_arch_version_channel` (`app_id`, `platform`, `arch`, `version`, `release_channel`),
        KEY `idx_app_latest` (`app_id`, `platform`, `release_channel`, `is_latest`),
        KEY `idx_release_time` (`release_time`),
        KEY `idx_status` (`status`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'App release table (version + package + download)';

-- ============================================================
-- App machine
-- One row = one machine environment reported by a client, used
-- to collect user machine info. Linked to app + user + tenant.
-- `machine_key` is a client-generated stable fingerprint so the
-- same machine updates the same row instead of inserting new ones.
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_app_machine` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `app_id` BIGINT UNSIGNED NOT NULL COMMENT 'App id (t_app_info.id)',
        `user_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'User id, 0 = anonymous',
        `tenant_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Tenant id, 0 = personal / none',
        `machine_key` VARCHAR(128) NOT NULL COMMENT 'Client-generated stable machine fingerprint',
        `machine_name` VARCHAR(128) DEFAULT NULL COMMENT 'Machine / host name',
        -- ----- OS -----
        `os_name` VARCHAR(32) DEFAULT NULL COMMENT 'OS name: windows / macos / linux / ios / android',
        `os_version` VARCHAR(64) DEFAULT NULL COMMENT 'OS version',
        `os_arch` VARCHAR(32) DEFAULT NULL COMMENT 'OS architecture: x64 / arm64 / x86',
        `kernel_version` VARCHAR(128) DEFAULT NULL COMMENT 'Kernel version',
        -- ----- Hardware -----
        `cpu_model` VARCHAR(128) DEFAULT NULL COMMENT 'CPU model',
        `cpu_cores` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'CPU logical cores, 0 = unknown',
        `cpu_freq_mhz` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'CPU frequency MHz, 0 = unknown',
        `memory_total` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Total memory bytes, 0 = unknown',
        `disk_total` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Total disk bytes, 0 = unknown',
        `disk_free` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Free disk bytes, 0 = unknown',
        `gpu_model` VARCHAR(128) DEFAULT NULL COMMENT 'GPU model',
        `screen_resolution` VARCHAR(32) DEFAULT NULL COMMENT 'Screen resolution, e.g. 1920x1080',
        `screen_scale` DECIMAL(4, 2) DEFAULT NULL COMMENT 'Screen scale factor, e.g. 1.50',
        -- ----- Network & locale -----
        `hostname` VARCHAR(128) DEFAULT NULL COMMENT 'Network hostname',
        `mac_address` VARCHAR(64) DEFAULT NULL COMMENT 'Primary MAC address',
        `ip_local` VARCHAR(64) DEFAULT NULL COMMENT 'Local IP',
        `ip_public` VARCHAR(64) DEFAULT NULL COMMENT 'Public IP as seen by server',
        `timezone` VARCHAR(64) DEFAULT NULL COMMENT 'Timezone, e.g. Asia/Shanghai',
        `language` VARCHAR(16) DEFAULT NULL COMMENT 'System language, e.g. zh-CN',
        -- ----- App runtime on this machine -----
        `app_version` VARCHAR(32) DEFAULT NULL COMMENT 'Installed app version',
        `runtime_version` VARCHAR(64) DEFAULT NULL COMMENT 'Runtime version, e.g. WebView2 / JRE / Tauri',
        `install_path` VARCHAR(512) DEFAULT NULL COMMENT 'Install path',
        `is_virtual` TINYINT NOT NULL DEFAULT 0 COMMENT 'Virtual machine: 0-no 1-yes',
        -- ----- Extra & audit -----
        `extra_json` JSON DEFAULT NULL COMMENT 'Extra machine info, free-form JSON',
        `first_seen_time` DATETIME DEFAULT NULL COMMENT 'First report time',
        `last_seen_time` DATETIME DEFAULT NULL COMMENT 'Last report time',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-disabled 1-enabled',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete: 0-no 1-yes',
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
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'App machine environment (per machine report)';

-- ============================================================
-- User table
-- Extended with profile, locale, account meta, and audit fields.
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_user_info` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `username` VARCHAR(64) NOT NULL COMMENT 'Username',
        `password` VARCHAR(255) NOT NULL COMMENT 'Password (bcrypt hash)',
        `nickname` VARCHAR(64) DEFAULT NULL COMMENT 'Nickname',
        `nickname_en` VARCHAR(64) DEFAULT NULL COMMENT 'Nickname (English)',
        `email` VARCHAR(128) DEFAULT NULL COMMENT 'Email',
        `phone` VARCHAR(20) DEFAULT NULL COMMENT 'Phone number',
        -- ----- Profile -----
        `avatar` VARCHAR(512) DEFAULT NULL COMMENT 'Avatar URL',
        `wallpaper` VARCHAR(512) DEFAULT NULL COMMENT 'Profile wallpaper URL',
        `gender` TINYINT NOT NULL DEFAULT 0 COMMENT 'Gender: 0-unknown 1-male 2-female 3-other',
        `birthday` DATE DEFAULT NULL COMMENT 'Birthday',
        `signature` VARCHAR(255) DEFAULT NULL COMMENT 'Personal signature / bio',
        `signature_en` VARCHAR(255) DEFAULT NULL COMMENT 'Personal signature / bio (English)',
        `real_name` VARCHAR(64) DEFAULT NULL COMMENT 'Real name',
        `id_card_no` VARCHAR(64) DEFAULT NULL COMMENT 'ID card number (encrypted)',
        -- ----- Locale -----
        `country` VARCHAR(64) DEFAULT NULL COMMENT 'Country',
        `province` VARCHAR(64) DEFAULT NULL COMMENT 'Province / state',
        `city` VARCHAR(64) DEFAULT NULL COMMENT 'City',
        `address` VARCHAR(255) DEFAULT NULL COMMENT 'Full address',
        `language` VARCHAR(16) NOT NULL DEFAULT 'zh-CN' COMMENT 'Preferred language, e.g. zh-CN / en-US',
        `timezone` VARCHAR(64) NOT NULL DEFAULT 'Asia/Shanghai' COMMENT 'Preferred timezone',
        -- ----- Account meta -----
        `source` VARCHAR(32) DEFAULT NULL COMMENT 'Registration source: web / tauri / ios / android / admin',
        `email_verified` TINYINT NOT NULL DEFAULT 0 COMMENT 'Email verified: 0-no 1-yes',
        `phone_verified` TINYINT NOT NULL DEFAULT 0 COMMENT 'Phone verified: 0-no 1-yes',
        `last_login_time` DATETIME DEFAULT NULL COMMENT 'Last login time',
        `last_login_ip` VARCHAR(64) DEFAULT NULL COMMENT 'Last login IP',
        -- ----- Status & audit -----
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-disabled 1-enabled',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete: 0-no 1-yes',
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
-- Tenant table
-- A tenant represents a company / customer in the SaaS system.
-- No foreign keys are used; all relations are stored in separate
-- binding tables (atomic tables only).
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_tenant_info` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `name` VARCHAR(128) NOT NULL COMMENT 'Tenant name',
        `name_en` VARCHAR(128) DEFAULT NULL COMMENT 'Tenant name (English)',
        `code` VARCHAR(64) NOT NULL COMMENT 'Tenant unique code',
        `contact` VARCHAR(64) DEFAULT NULL COMMENT 'Contact person',
        `phone` VARCHAR(20) DEFAULT NULL COMMENT 'Contact phone',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-disabled 1-enabled',
        `plan_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Current plan id (reference only)',
        `expire_time` DATETIME DEFAULT NULL COMMENT 'Expire time',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete: 0-no 1-yes',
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
-- A user can belong to multiple tenants, and a tenant can have
-- multiple users. Owner flag marks the tenant creator.
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_tenant_user` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `tenant_id` BIGINT UNSIGNED NOT NULL COMMENT 'Tenant id',
        `user_id` BIGINT UNSIGNED NOT NULL COMMENT 'User id',
        `is_owner` TINYINT NOT NULL DEFAULT 0 COMMENT 'Is tenant owner: 0-no 1-yes',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-disabled 1-enabled',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_tenant_user` (`tenant_id`, `user_id`),
        KEY `idx_user_id` (`user_id`),
        KEY `idx_tenant_owner` (`tenant_id`, `is_owner`),
        KEY `idx_tenant_status` (`tenant_id`, `status`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'Tenant-user relation table';

-- ============================================================
-- User role table
-- tenant_id = 0 means system built-in role (shared by all tenants).
-- tenant_id > 0 means tenant-customized role.
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_user_role_info` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `tenant_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Tenant id, 0 = system built-in',
        `name` VARCHAR(64) NOT NULL COMMENT 'Role name',
        `name_en` VARCHAR(64) DEFAULT NULL COMMENT 'Role name (English)',
        `code` VARCHAR(64) NOT NULL COMMENT 'Role code',
        `description` VARCHAR(255) DEFAULT NULL COMMENT 'Role description',
        `description_en` VARCHAR(255) DEFAULT NULL COMMENT 'Role description (English)',
        `is_system` TINYINT NOT NULL DEFAULT 0 COMMENT 'Is system role: 0-no 1-yes',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-disabled 1-enabled',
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
-- Binds a user to a role, scoped by tenant.
-- One user can hold multiple roles inside the same tenant.
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_user_role_relation` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `tenant_id` BIGINT UNSIGNED NOT NULL COMMENT 'Tenant id',
        `user_id` BIGINT UNSIGNED NOT NULL COMMENT 'User id',
        `role_id` BIGINT UNSIGNED NOT NULL COMMENT 'Role id',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-disabled 1-enabled',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_tenant_user_role` (`tenant_id`, `user_id`, `role_id`),
        KEY `idx_user_id` (`user_id`),
        KEY `idx_role_id` (`role_id`),
        KEY `idx_tenant_user_status` (`tenant_id`, `user_id`, `status`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'User role relation table';

-- ============================================================
-- User LLM usage table
-- One row = one LLM call made by a user (raw log, not aggregated).
--
-- Provider code and model id are stored as plain strings, aligned
-- with the langhub catalog. `kind` matches langhub's model kinds
-- (chat / image / video / audio).
--
-- `usage_type` distinguishes token directions for chat models:
--   input / output. It is NULL for models that do not split tokens
--   (image / video / audio).
-- No foreign keys are used, consistent with the rest of the schema.
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_user_llm_usage` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `user_id` BIGINT UNSIGNED NOT NULL COMMENT 'User id',
        `tenant_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Tenant id, 0 = personal / no tenant',
        `kind` VARCHAR(16) NOT NULL DEFAULT 'chat' COMMENT 'Model kind: chat / image / video / audio',
        `provider_code` VARCHAR(64) NOT NULL COMMENT 'Provider code, e.g. openai / anthropic',
        `model_id` VARCHAR(128) NOT NULL COMMENT 'Model id, e.g. gpt-4o',
        `tokens` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Token count for this call',
        `usage_type` VARCHAR(16) DEFAULT NULL COMMENT 'Token direction for chat: input / output; NULL otherwise',
        `duration_ms` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Call duration in milliseconds, 0 = unknown',
        `success` TINYINT NOT NULL DEFAULT 1 COMMENT 'Call succeeded: 0-no 1-yes',
        `request_id` VARCHAR(64) DEFAULT NULL COMMENT 'Upstream request id, for tracing',
        `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Call time',
        PRIMARY KEY (`id`),
        KEY `idx_user_time` (`user_id`, `created_at`),
        KEY `idx_tenant_time` (`tenant_id`, `created_at`),
        KEY `idx_kind_time` (`kind`, `created_at`),
        KEY `idx_provider_model` (`provider_code`, `model_id`),
        KEY `idx_usage_type` (`usage_type`),
        KEY `idx_created_at` (`created_at`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'User LLM usage table (one row per call)';

-- ============================================================
-- User LLM integral table
-- One row = one user's integral (points) record.
-- The row is created on the user's first top-up and is only
-- updated afterwards; no new rows are inserted for later top-ups.
-- `user_id` is unique so there is exactly one row per user.
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_user_llm_integral` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `user_id` BIGINT UNSIGNED NOT NULL COMMENT 'User id',
        `tenant_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Tenant id, 0 = personal / no tenant',
        `integral` BIGINT NOT NULL DEFAULT 0 COMMENT 'Current integral (points) balance',
        `total_recharge` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Cumulative points ever recharged',
        `total_consume` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Cumulative points ever consumed',
        `first_recharge_time` DATETIME DEFAULT NULL COMMENT 'First top-up time',
        `last_recharge_time` DATETIME DEFAULT NULL COMMENT 'Last top-up time',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-disabled 1-enabled',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete: 0-no 1-yes',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_user_id` (`user_id`),
        KEY `idx_tenant_id` (`tenant_id`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`),
        KEY `idx_update_time` (`update_time`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'User LLM integral table (one row per user)';

-- ============================================================
-- User member table
-- One row = one user's membership record.
-- Only the membership expiry time is tracked, stored as a UNIX
-- timestamp (seconds). `expire_at` = 0 means no active membership.
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_user_member` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `user_id` BIGINT UNSIGNED NOT NULL COMMENT 'User id',
        `tenant_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Tenant id, 0 = personal / no tenant',
        `expire_at` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Membership expiry time (UNIX seconds), 0 = none',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-disabled 1-enabled',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete: 0-no 1-yes',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Create time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_user_id` (`user_id`),
        KEY `idx_tenant_id` (`tenant_id`),
        KEY `idx_expire_at` (`expire_at`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'User member table';

-- ============================================================
-- Initialization data
-- ============================================================
-- ------------------------------------------------------------
-- Default tenant
-- ------------------------------------------------------------
INSERT INTO
    `t_tenant_info` (`id`, `name`, `name_en`, `code`, `contact`, `phone`, `status`, `plan_id`, `expire_time`, `is_deleted`)
VALUES
    (1, '默认租户', 'Default Tenant', 'default', 'admin', '13800000000', 1, 0, NULL, 0) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);


-- ------------------------------------------------------------
-- System built-in roles (tenant_id = 0)
-- SUPER_ADMIN : platform super administrator
-- TENANT_ADMIN: tenant administrator
-- TENANT_USER : normal tenant member
-- ------------------------------------------------------------
INSERT INTO
    `t_user_role_info` (`id`, `tenant_id`, `name`, `name_en`, `code`, `description`, `description_en`, `is_system`, `status`)
VALUES
    (1, 0, '超级管理员', 'Super Admin', 'SUPER_ADMIN', '平台超级管理员', 'Platform super administrator', 1, 1),
    (2, 0, '租户管理员', 'Tenant Admin', 'TENANT_ADMIN', '租户管理员', 'Tenant administrator', 1, 1),
    (3, 0, '租户用户', 'Tenant User', 'TENANT_USER', '普通租户成员', 'Normal tenant member', 1, 1) ON DUPLICATE KEY
UPDATE `name` =
VALUES
    (`name`);

-- ============================================================
-- User model cost record table
-- One row = one billable model call made by a C-side user
-- (t_user_info). Only identity + vendor + model + time are
-- stored here; pricing and credit details are resolved from
-- the system catalog (vendor / model / billing / credit rate).
-- No foreign keys, consistent with the rest of the schema.
-- ============================================================
CREATE TABLE
    IF NOT EXISTS `t_user_model_cost_record` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
        `record_no` VARCHAR(64) NOT NULL COMMENT 'Business record number, unique, used for idempotency and reconciliation',
        `user_id` BIGINT UNSIGNED NOT NULL COMMENT 'C-side user id (t_user_info.id)',
        `tenant_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Tenant id, 0 = personal / no tenant',
        `vendor_id` BIGINT UNSIGNED NOT NULL COMMENT 'Vendor id (system vendor catalog)',
        `model_id` BIGINT UNSIGNED NOT NULL COMMENT 'Model id (system model catalog)',
        `modality` VARCHAR(16) NOT NULL DEFAULT 'chat' COMMENT 'Model kind snapshot: chat / image / video / audio',
        `status` TINYINT NOT NULL DEFAULT 1 COMMENT 'Status: 0-disabled 1-enabled',
        `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT 'Soft delete: 0-no 1-yes',
        `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Cost record time',
        `update_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uk_record_no` (`record_no`),
        KEY `idx_user_time` (`user_id`, `create_time`),
        KEY `idx_tenant_time` (`tenant_id`, `create_time`),
        KEY `idx_vendor_id` (`vendor_id`),
        KEY `idx_model_id` (`model_id`),
        KEY `idx_modality_time` (`modality`, `create_time`),
        KEY `idx_status` (`status`),
        KEY `idx_is_deleted` (`is_deleted`),
        KEY `idx_create_time` (`create_time`)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = 'User model cost record table (one row per billable call)';

-- ------------------------------------------------------------
-- User model cost records
-- Sample rows only; real records are written at runtime.
-- ------------------------------------------------------------
INSERT INTO
    `t_user_model_cost_record` (`id`, `record_no`, `user_id`, `tenant_id`, `vendor_id`, `model_id`, `modality`, `status`, `is_deleted`)
VALUES
    (1, 'COST-20250101-000001', 1, 0, 1, 1, 'chat', 1, 0),
    (2, 'COST-20250101-000002', 1, 0, 23, 15, 'video', 1, 0),
    (3, 'COST-20250101-000003', 1, 0, 34, 29, 'image', 1, 0),
    (4, 'COST-20250101-000004', 1, 0, 40, 35, 'audio', 1, 0) ON DUPLICATE KEY
UPDATE `record_no` =
VALUES
    (`record_no`);