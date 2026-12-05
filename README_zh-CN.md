<p align="center">
    <img src="https://raw.githubusercontent.com/0xhappyboy/Basenest/main/assets/logo_1.png" alt="Portal" width="100" height="100" >
</p>
<h1 align="center">
    Basenest
</h1>
<h4 align="center">
专为 AI 分销商打造的 SaaS 管理系统，覆盖模型聚合、计费结算与客户运营。
</h4>
<p align="center">
<a href="./README_zh-CN.md">简体中文</a> | <a href="./README.md">English</a>
</p>

## 概述

Basenest 是一个专为 AI 分销商设计的 SaaS 管理平台，帮助你聚合多家 AI 供应商的模型，管理计费与积分体系，运营客户群体，提供：

- **系统管理**：用户、角色、权限、菜单、部门、职务管理
- **供应商与 AI 管理**：AI 供应商和模型管理，支持展开模型列表
- **经济管理**：计费、货币、汇率、模型计费、会员计费、工作模型管理
- **业务管理**：业务用户、应用、用量统计、积分、会员、充值记录、调用记录
- **数据大盘**：实时监控、经营报表、收入分析、成本监控、模型效能、用户价值分析

## 环境要求

```
>= jdk17
```

## 环境变量

应用程序读取以下环境变量。如果未设置环境变量，将使用 `application.properties` 中的默认值。

| 变量名               | 说明                                                                            | 默认值                                      |
| -------------------- | ------------------------------------------------------------------------------- | ------------------------------------------- |
| `JWT_SECRET`         | 用于签名和验证 JWT 令牌的密钥。HS256 至少需要 32 字节。**生产环境中必须设置。** | `dev-secret-change-me-dev-secret-change-me` |
| `JWT_EXPIRE_DAYS`    | 令牌有效期（天）。                                                              | `7`                                         |
| `LOGIN_MAX_FAILED`   | 账户临时锁定前的最大登录失败次数。                                              | `5`                                         |
| `LOGIN_LOCK_MINUTES` | 登录失败次数过多后的锁定时间（分钟）。                                          | `15`                                        |

## 数据库结构

<img src="https://raw.githubusercontent.com/0xhappyboy/Basenest/main/assets/UML_2.png" >

### basenest-system（系统数据库）

| 表名                            | 说明                                            |
| ------------------------------- | ----------------------------------------------- |
| `t_sys_user`                    | 系统用户（管理员账号）                          |
| `t_sys_user_login`              | 系统用户登录令牌                                |
| `t_sys_dept`                    | 部门                                            |
| `t_sys_job_title`               | 职务                                            |
| `t_sys_role`                    | 系统角色                                        |
| `t_sys_permission_code`         | 权限码                                          |
| `t_sys_user_role`               | 用户-角色关联                                   |
| `t_sys_role_permissions`        | 角色-权限关联                                   |
| `t_sys_menu`                    | 系统菜单                                        |
| `t_sys_ai_vendor`               | AI 供应商                                       |
| `t_sys_ai_model`                | AI 模型                                         |
| `t_sys_ai_model_billing`        | 模型计费规则                                    |
| `t_sys_working_model`           | 工作模型（对外暴露的供应商-模型对，含 API Key） |
| `t_sys_currency`                | 法币                                            |
| `t_sys_exchange_rate`           | 货币汇率                                        |
| `t_sys_billing`                 | 模型单元积分计费                                |
| `t_sys_member_billing`          | 会员计费                                        |
| `t_sys_dict_member_type`        | 会员类型字典                                    |
| `t_sys_dict_model_billing_unit` | 模型计费单位字典                                |
| `t_sys_dict_model_type`         | 模型类型字典                                    |
| `t_sys_operation_log`           | 系统操作日志                                    |

### basenest-service（业务数据库）

| 表名                              | 说明          |
| --------------------------------- | ------------- |
| `t_user_info`                     | 业务用户      |
| `t_user_login`                    | 用户登录令牌  |
| `t_user_role_info`                | 用户角色      |
| `t_user_role_relation`            | 用户-角色关联 |
| `t_user_llm_usage`                | LLM 使用记录  |
| `t_user_llm_integral`             | 用户积分      |
| `t_user_member`                   | 用户会员      |
| `t_user_member_recharge_record`   | 会员充值记录  |
| `t_user_integral_recharge_record` | 积分充值记录  |
| `t_service_model_call_record`     | 模型调用记录  |
| `t_app_info`                      | 应用注册表    |
| `t_app_release`                   | 应用版本      |
| `t_app_machine`                   | 应用机器环境  |

## 快速开始

1. 启动 MySQL 容器并自动初始化数据库：

```bash
cd db/mysql/
docker compose up -d
```

2. （可选）生成模拟数据：

```bash
cd mock/
poetry install
poetry run mock-data
```

3. 启动后端服务

```bash
cd services/basenest-service-core/
./mvnw spring-boot:run
```

4. 启动前端

```bash
cd frontend/manager/
npm install
npm run dev
```

```
http://localhost:3000
```

5. 默认登录：admin / Admin@123
