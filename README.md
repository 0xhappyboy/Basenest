<h1 align="center">
    Basenest
</h1>
<h4 align="center">
A universal multi-tenant SaaS platform framework, a foundational system that supports a variety of desktop and cloud-based applications.
</h4>
<p align="center">
<a href="./README_zh-CN.md">简体中文</a> | <a href="./README.md">English</a>
</p>

## Overview

Basenest is a multi-tenant SaaS management platform that provides:

- **System Management**: User, role, permission, menu, department, and job title management
- **Vendor & AI Management**: AI vendor and model management with expandable model lists
- **Economy Management**: Billing, currency, exchange rate, model billing, and credit rate management
- **Service Management**: Business users, apps, tenants, usage statistics, integrals, members, and cost records

## Environment

```
>= jdk17
```

## Environment Variables

The application reads the following environment variables. If an environment variable is not set, the default value from `application.properties` is used.

| Variable             | Description                                                                                                        | Default                                     |
| -------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------- |
| `JWT_SECRET`         | Secret used to sign and verify JWT tokens. Must be at least 32 bytes for HS256. **Always set this in production.** | `dev-secret-change-me-dev-secret-change-me` |
| `JWT_EXPIRE_DAYS`    | Token validity in days.                                                                                            | `7`                                         |
| `LOGIN_MAX_FAILED`   | Max failed login attempts before the account is temporarily locked.                                                | `5`                                         |
| `LOGIN_LOCK_MINUTES` | Lockout duration in minutes after too many failed attempts.                                                        | `15`                                        |

## Database Structure

### basenest-system (System Database)

| Table                          | Description                   |
| ------------------------------ | ----------------------------- |
| `t_sys_user`                   | System users (admin accounts) |
| `t_sys_user_login`             | System user login tokens      |
| `t_sys_dept`                   | Departments                   |
| `t_sys_job_title`              | Job titles                    |
| `t_sys_role`                   | System roles                  |
| `t_sys_permission_code`        | Permission codes              |
| `t_sys_user_role`              | User-role relations           |
| `t_sys_role_permissions`       | Role-permission relations     |
| `t_sys_menu`                   | System menus                  |
| `t_sys_ai_vendor`              | AI vendors                    |
| `t_sys_ai_model`               | AI models                     |
| `t_sys_ai_model_billing`       | Model billing rules           |
| `t_sys_ai_model_credit_rate`   | Model credit rates            |
| `t_sys_currency_exchange_rate` | Currency exchange rates       |

### basenest-service (Service Database)

| Table                      | Description              |
| -------------------------- | ------------------------ |
| `t_user_info`              | Business users           |
| `t_user_login`             | User login tokens        |
| `t_tenant_info`            | Tenants                  |
| `t_tenant_user`            | Tenant-user relations    |
| `t_user_role_info`         | User roles               |
| `t_user_role_relation`     | User-role relations      |
| `t_user_llm_usage`         | LLM usage records        |
| `t_user_llm_integral`      | User integrals           |
| `t_user_member`            | User memberships         |
| `t_user_model_cost_record` | Model cost records       |
| `t_app_info`               | Application registry     |
| `t_app_release`            | App releases             |
| `t_app_machine`            | App machine environments |

## Quick Start

1. Start MySQL container with auto-initialization:
   ```bash
   cd db/mysql/
   docker compose up -d
   ```
2. (Optional) Generate mock data:

```bash
cd mock/
poetry install
poetry run mock-data
```

3. Start backend service

```bash
cd services/basenest-service-core/
./mvnw spring-boot:run
```

4. Start frontend:

```bash
cd frontend/manager/
npm install
npm run dev
```

```
http://localhost:3000
```

5. Default login: admin / Admin@123
