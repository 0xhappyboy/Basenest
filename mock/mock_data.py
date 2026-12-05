import random
from datetime import datetime, timedelta
from decimal import Decimal
import pymysql

# Database configuration
DB_CONFIG = {
    "service": {
        "host": "127.0.0.1",
        "port": 3306,
        "user": "root",
        "password": "root123456",
        "database": "basenest-service",
        "charset": "utf8mb4",
    },
    "system": {
        "host": "127.0.0.1",
        "port": 3306,
        "user": "root",
        "password": "root123456",
        "database": "basenest-system",
        "charset": "utf8mb4",
    },
}


def get_connection(db_name: str) -> pymysql.Connection:
    """Get database connection."""
    return pymysql.connect(**DB_CONFIG[db_name])


def random_date(days_ago: int = 365) -> datetime:
    """Generate random datetime within past N days."""
    return datetime.now() - timedelta(
        days=random.randint(0, days_ago),
        hours=random.randint(0, 23),
        minutes=random.randint(0, 59),
    )


def random_phone() -> str:
    """Generate random phone number."""
    prefixes = ["138", "139", "150", "151", "152", "186", "187", "188"]
    return random.choice(prefixes) + "".join([str(random.randint(0, 9)) for _ in range(8)])


def random_email(username: str) -> str:
    """Generate random email."""
    domains = ["gmail.com", "qq.com", "163.com", "outlook.com", "basenest.local"]
    return f"{username}@{random.choice(domains)}"


def get_user_tenant_map(cursor) -> dict:
    """Get mapping of user_id to tenant_id from t_tenant_user table."""
    cursor.execute("""
        SELECT user_id, tenant_id 
        FROM t_tenant_user 
        WHERE status = 1
    """)
    result = {}
    for row in cursor.fetchall():
        user_id, tenant_id = row
        if user_id not in result:
            result[user_id] = tenant_id
    return result


def table_exists(cursor, table_name: str) -> bool:
    """Check if table exists in current database."""
    cursor.execute("""
        SELECT COUNT(*) FROM information_schema.tables 
        WHERE table_schema = DATABASE() AND table_name = %s
    """, (table_name,))
    return cursor.fetchone()[0] > 0


def column_exists(cursor, table_name: str, column_name: str) -> bool:
    """Check if column exists in table."""
    cursor.execute("""
        SELECT COUNT(*) FROM information_schema.columns 
        WHERE table_schema = DATABASE() AND table_name = %s AND column_name = %s
    """, (table_name, column_name))
    return cursor.fetchone()[0] > 0


# basenest-service database mocks
def mock_user_info(conn: pymysql.Connection, count: int = 50) -> None:
    """Insert mock user data."""
    cursor = conn.cursor()
    usernames = set()
    cursor.execute("SELECT id FROM t_tenant_info WHERE is_deleted = 0")
    tenant_ids = [row[0] for row in cursor.fetchall()]
    
    for i in range(2, count + 2):
        username = f"user{i:04d}"
        while username in usernames:
            i += 1
            username = f"user{i:04d}"
        usernames.add(username)
        nickname = f"用户{i:04d}"
        nickname_en = f"User {i:04d}"
        email = random_email(username)
        phone = random_phone()
        gender = random.choice([0, 1, 2])
        status = random.choice([1, 1, 1, 0])
        source = random.choice(["web", "tauri", "ios", "android"])
        last_login = random_date(30) if status == 1 else None
        tenant_id = random.choice(tenant_ids) if tenant_ids and random.random() < 0.7 else 0
        cursor.execute(
            """
            INSERT INTO t_user_info 
            (username, password, nickname, nickname_en, email, phone, gender, 
             status, source, last_login_time, last_login_ip, create_time)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE nickname=VALUES(nickname)
            """,
            (
                username,
                "$2a$10$TotG3xHI4b9K3Ql0SZCcPuu47DPvDZjYj3q3WI35VnWEepo96AJZe",
                nickname,
                nickname_en,
                email,
                phone,
                gender,
                status,
                source,
                last_login,
                f"192.168.1.{random.randint(1, 255)}",
                random_date(365),
            ),
        )
        if tenant_id > 0:
            cursor.execute(
                """
                INSERT INTO t_tenant_user 
                (tenant_id, user_id, is_owner, status)
                VALUES (%s, %s, %s, 1)
                ON DUPLICATE KEY UPDATE status=1
                """,
                (tenant_id, i, random.choice([0, 1])),
            )
    conn.commit()
    cursor.close()
    print(f"Mocked {count} users in t_user_info")


def mock_tenant_info(conn: pymysql.Connection, count: int = 10) -> None:
    """Insert mock tenant data."""
    cursor = conn.cursor()
    tenants = [
        ("默认租户", "Default Tenant", "default"),
        ("科技企业", "Tech Corp", "tech-corp"),
        ("创新实验室", "Innovation Lab", "innovation-lab"),
        ("云服务公司", "Cloud Services", "cloud-services"),
        ("数据智能", "Data Intelligence", "data-intel"),
        ("人工智能公司", "AI Company", "ai-company"),
        ("电商平台", "E-Commerce Platform", "ecommerce"),
        ("金融科技", "FinTech", "fintech"),
        ("教育科技", "EdTech", "edtech"),
        ("医疗健康", "Healthcare", "healthcare"),
    ]
    for i, (name, name_en, code) in enumerate(tenants[:count], 1):
        cursor.execute(
            """
            INSERT INTO t_tenant_info 
            (id, name, name_en, code, contact, phone, status, expire_time, is_deleted)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, 0)
            ON DUPLICATE KEY UPDATE name=VALUES(name)
            """,
            (
                i, name, name_en, code,
                f"联系人{i}", random_phone(),
                random.choice([1, 1, 1, 0]),
                datetime.now() + timedelta(days=random.randint(30, 365)),
            ),
        )
    conn.commit()
    cursor.close()
    print(f"Mocked {min(count, len(tenants))} tenants in t_tenant_info")


def mock_tenant_user(conn: pymysql.Connection) -> None:
    """Insert mock tenant-user relations."""
    cursor = conn.cursor()
    cursor.execute("""
        SELECT u.id FROM t_user_info u 
        WHERE u.is_deleted = 0 AND u.id > 1
        AND NOT EXISTS (SELECT 1 FROM t_tenant_user tu WHERE tu.user_id = u.id AND tu.status = 1)
        LIMIT 20
    """)
    users_without_tenant = [row[0] for row in cursor.fetchall()]
    cursor.execute("SELECT id FROM t_tenant_info WHERE is_deleted = 0")
    tenants = [row[0] for row in cursor.fetchall()]
    
    for user_id in users_without_tenant[:len(users_without_tenant)//2]:
        if tenants:
            cursor.execute(
                """
                INSERT INTO t_tenant_user (tenant_id, user_id, is_owner, status)
                VALUES (%s, %s, %s, 1)
                ON DUPLICATE KEY UPDATE status=1
                """,
                (random.choice(tenants), user_id, random.choice([0, 1])),
            )
    conn.commit()
    cursor.close()
    print("Mocked tenant-user relations in t_tenant_user")


def mock_user_llm_usage(conn: pymysql.Connection, count: int = 200) -> None:
    """Insert mock LLM usage records."""
    cursor = conn.cursor()
    user_tenant_map = get_user_tenant_map(cursor)
    user_ids = list(user_tenant_map.keys()) if user_tenant_map else [1]
    
    kinds = ["chat", "image", "video", "audio"]
    providers = ["OpenAI", "Anthropic", "Google", "DeepSeek", "Alibaba"]
    models = {
        "chat": ["gpt-4o", "claude-sonnet-4", "gemini-2.5-pro", "deepseek-chat"],
        "image": ["dall-e-3", "midjourney-v6", "stable-diffusion-3"],
        "video": ["sora-1", "runway-gen-3", "pika-1.5"],
        "audio": ["eleven-v3", "openai-tts", "azure-tts"],
    }
    cursor.execute("SELECT id FROM t_app_info WHERE is_deleted = 0")
    app_ids = [row[0] for row in cursor.fetchall()]
    default_app_id = app_ids[0] if app_ids else 1
    
    for _ in range(count):
        user_id = random.choice(user_ids)
        kind = random.choice(kinds)
        tokens = random.randint(100, 100000) if kind == "chat" else random.randint(1, 100)
        cursor.execute(
            """
            INSERT INTO t_user_llm_usage 
            (user_id, tenant_id, application_id, kind, provider_code, model_id, tokens, 
             usage_type, duration_ms, success, request_id, created_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                user_id, user_tenant_map.get(user_id, 0),
                random.choice(app_ids) if app_ids else default_app_id,
                kind, random.choice(providers), random.choice(models[kind]),
                tokens, random.choice(["input", "output"]) if kind == "chat" else None,
                random.randint(100, 30000), random.choice([1, 1, 1, 1, 0]),
                f"req-{random.randint(100000, 999999)}", random_date(90),
            ),
        )
    conn.commit()
    cursor.close()
    print(f"Mocked {count} LLM usage records in t_user_llm_usage")


def mock_user_llm_integral(conn: pymysql.Connection) -> None:
    """Insert mock user integral data."""
    cursor = conn.cursor()
    user_tenant_map = get_user_tenant_map(cursor)
    for user_id in list(user_tenant_map.keys()) if user_tenant_map else [1]:
        integral = random.randint(0, 100000)
        total_recharge = integral + random.randint(0, 50000)
        cursor.execute(
            """
            INSERT INTO t_user_llm_integral 
            (user_id, tenant_id, integral, total_recharge, total_consume,
             first_recharge_time, last_recharge_time, status)
            VALUES (%s, %s, %s, %s, %s, %s, %s, 1)
            ON DUPLICATE KEY UPDATE 
            integral=VALUES(integral), total_recharge=VALUES(total_recharge), total_consume=VALUES(total_consume)
            """,
            (
                user_id, user_tenant_map.get(user_id, 0), integral, total_recharge,
                total_recharge - integral, random_date(365), random_date(30),
            ),
        )
    conn.commit()
    cursor.close()
    print("Mocked user integrals in t_user_llm_integral")


def mock_user_member(conn: pymysql.Connection) -> None:
    """Insert mock user member data."""
    cursor = conn.cursor()
    user_tenant_map = get_user_tenant_map(cursor)
    for user_id in list(user_tenant_map.keys()) if user_tenant_map else [1]:
        expire_at = int((datetime.now() + timedelta(days=random.randint(1, 365))).timestamp()) if random.random() < 0.6 else 0
        cursor.execute(
            """
            INSERT INTO t_user_member (user_id, tenant_id, expire_at, status)
            VALUES (%s, %s, %s, 1)
            ON DUPLICATE KEY UPDATE expire_at=VALUES(expire_at)
            """,
            (user_id, user_tenant_map.get(user_id, 0), expire_at),
        )
    conn.commit()
    cursor.close()
    print("Mocked user members in t_user_member")


def mock_app_info(conn: pymysql.Connection) -> None:
    """Insert mock app info data."""
    cursor = conn.cursor()
    apps = [
        ("basenest-desktop", "desktop-pro", "Basenest Desktop", "桌面客户端"),
        ("basenest-mobile", "mobile-ios", "Basenest Mobile", "移动应用"),
        ("basenest-web", "web-app", "Basenest Web", "Web 应用"),
        ("basenest-cli", "cli-tool", "Basenest CLI", "命令行工具"),
        ("basenest-api", "api-service", "Basenest API", "API 服务"),
    ]
    for i, (app_key, code, name, desc) in enumerate(apps, 1):
        cursor.execute(
            """
            INSERT INTO t_app_info 
            (id, app_key, code, name, name_en, description, description_en,
             platform, app_type, status, is_public)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 1, 1)
            ON DUPLICATE KEY UPDATE name=VALUES(name)
            """,
            (i, app_key, code, name, name, desc, f"{name} Application",
             random.choice(["windows", "macos", "linux", "ios", "android", "web"]),
             random.choice(["desktop", "mobile", "web", "cli", "service"])),
        )
    conn.commit()
    cursor.close()
    print(f"Mocked {len(apps)} apps in t_app_info")


def mock_user_member_recharge_record(conn: pymysql.Connection, count: int = 50) -> None:
    """Insert mock member recharge records."""
    cursor = conn.cursor()
    if not table_exists(cursor, 't_user_member_recharge_record'):
        print("Table t_user_member_recharge_record does not exist, skipping...")
        cursor.close()
        return
    
    user_tenant_map = get_user_tenant_map(cursor)
    user_ids = list(user_tenant_map.keys()) if user_tenant_map else [1]
    
    cursor.execute("""
        SELECT id, duration_days, price, currency 
        FROM `basenest-system`.t_sys_dict_member_type 
        WHERE status = 1 AND is_deleted = 0
    """)
    member_types = cursor.fetchall() or [(1, 7, 2.99, 'USD'), (2, 30, 9.99, 'USD'), (3, 90, 24.99, 'USD'), (4, 365, 99.99, 'USD')]
    
    for i in range(count):
        member_type_id, duration_days, price, currency = random.choice(member_types)
        user_id = random.choice(user_ids)
        cursor.execute(
            """
            INSERT INTO t_user_member_recharge_record 
            (record_no, user_id, tenant_id, member_type_id, duration_days, amount, currency,
             payment_method, transaction_id, status, is_deleted, create_time)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 0, %s)
            ON DUPLICATE KEY UPDATE status=VALUES(status)
            """,
            (
                f"MRC-{datetime.now().strftime('%Y%m%d')}-{i+1:06d}",
                user_id, user_tenant_map.get(user_id, 0),
                member_type_id, duration_days, price, currency,
                random.choice(["stripe", "paypal", "alipay", "wechat", "bank_transfer"]),
                f"txn_{random.randint(100000, 999999)}",
                random.choice([1, 1, 1, 0, 2]), random_date(180),
            ),
        )
    conn.commit()
    cursor.close()
    print(f"Mocked {count} member recharge records in t_user_member_recharge_record")


def mock_user_integral_recharge_record(conn: pymysql.Connection, count: int = 80) -> None:
    """Insert mock integral recharge records."""
    cursor = conn.cursor()
    if not table_exists(cursor, 't_user_integral_recharge_record'):
        print("Table t_user_integral_recharge_record does not exist, skipping...")
        cursor.close()
        return
    
    user_tenant_map = get_user_tenant_map(cursor)
    user_ids = list(user_tenant_map.keys()) if user_tenant_map else [1]
    
    for i in range(count):
        integral = random.choice([100, 500, 1000, 5000, 10000, 50000])
        user_id = random.choice(user_ids)
        cursor.execute(
            """
            INSERT INTO t_user_integral_recharge_record 
            (record_no, user_id, tenant_id, integral, amount, currency,
             payment_method, transaction_id, status, is_deleted, create_time)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 0, %s)
            ON DUPLICATE KEY UPDATE status=VALUES(status)
            """,
            (
                f"IRC-{datetime.now().strftime('%Y%m%d')}-{i+1:06d}",
                user_id, user_tenant_map.get(user_id, 0), integral,
                round(integral / 100 * 1.0, 2), "USD",
                random.choice(["stripe", "paypal", "alipay", "wechat", "bank_transfer"]),
                f"txn_{random.randint(100000, 999999)}",
                random.choice([1, 1, 1, 0, 2]), random_date(180),
            ),
        )
    conn.commit()
    cursor.close()
    print(f"Mocked {count} integral recharge records in t_user_integral_recharge_record")


def mock_service_model_call_record(conn: pymysql.Connection, count: int = 150) -> None:
    """Insert mock model call records."""
    cursor = conn.cursor()
    if not table_exists(cursor, 't_service_model_call_record'):
        print("Table t_service_model_call_record does not exist, skipping...")
        cursor.close()
        return
    
    user_tenant_map = get_user_tenant_map(cursor)
    user_ids = list(user_tenant_map.keys()) if user_tenant_map else [1]
    cursor.execute("SELECT id FROM t_app_info WHERE is_deleted = 0")
    app_ids = [row[0] for row in cursor.fetchall()]
    default_app_id = app_ids[0] if app_ids else 1
    
    model_configs = {
        "chat": {"unit": "k_token", "min_price": 0.0001, "max_price": 0.015, "usage_range": (1, 100)},
        "image": {"unit": "image", "min_price": 0.01, "max_price": 0.08, "usage_range": (1, 10)},
        "video": {"unit": "second", "min_price": 0.05, "max_price": 0.4, "usage_range": (5, 60)},
        "audio": {"unit": "second", "min_price": 0.0001, "max_price": 0.0005, "usage_range": (10, 300)},
    }
    vendor_models = {
        1: [1, 2], 2: [3, 4], 3: [5], 4: [6, 7], 15: [11],
        23: [15, 16], 24: [17, 18], 26: [20, 21], 34: [29], 35: [30], 40: [35],
    }
    
    for i in range(count):
        user_id = random.choice(user_ids)
        modality = random.choice(list(model_configs.keys()))
        config = model_configs[modality]
        vendor_id = random.choice(list(vendor_models.keys()))
        model_id = random.choice(vendor_models[vendor_id])
        usage_value = random.randint(*config["usage_range"])
        unit_price = round(random.uniform(config["min_price"], config["max_price"]), 8)
        
        cursor.execute(
            """
            INSERT INTO t_service_model_call_record 
            (user_id, tenant_id, application_id, vendor_id, model_id, modality,
             billing_unit, usage_value, unit_price_usd, total_cost_usd, credit_cost,
             success, request_id, call_time, status, is_deleted)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 1, 0)
            """,
            (
                user_id, user_tenant_map.get(user_id, 0),
                random.choice(app_ids) if app_ids else default_app_id,
                vendor_id, model_id, modality, config["unit"],
                usage_value, unit_price, round(usage_value * unit_price, 8), usage_value,
                random.choice([1, 1, 1, 1, 0]), f"req-{random.randint(100000, 999999)}",
                random_date(90),
            ),
        )
    conn.commit()
    cursor.close()
    print(f"Mocked {count} model call records in t_service_model_call_record")


# basenest-system database mocks
def mock_system_user(conn: pymysql.Connection, count: int = 20) -> None:
    """Insert mock system users."""
    cursor = conn.cursor()
    departments = ["技术部", "产品部", "运营部", "市场部", "人事部"]
    job_titles = ["工程师", "高级工程师", "产品经理", "运营专员", "总监"]
    for i in range(2, count + 2):
        cursor.execute(
            """
            INSERT INTO t_sys_user 
            (username, password, nickname, nickname_en, real_name, email, phone,
             dept, job_title, is_super, status, last_login_time)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 0, %s, %s)
            ON DUPLICATE KEY UPDATE nickname=VALUES(nickname)
            """,
            (
                f"sysuser{i:03d}", "$2a$10$TotG3xHI4b9K3Ql0SZCcPuu47DPvDZjYj3q3WI35VnWEepo96AJZe",
                f"系统用户{i:03d}", f"System User {i:03d}", f"用户{i:03d}",
                random_email(f"sysuser{i:03d}"), random_phone(),
                random.choice(departments), random.choice(job_titles),
                random.choice([1, 1, 1, 0]), random_date(30) if random.random() > 0.25 else None,
            ),
        )
    conn.commit()
    cursor.close()
    print(f"Mocked {count} system users in t_sys_user")


def mock_system_user_role(conn: pymysql.Connection) -> None:
    """Assign roles to system users."""
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM t_sys_user WHERE is_deleted = 0 AND id > 1")
    for (user_id,) in cursor.fetchall():
        cursor.execute(
            """
            INSERT INTO t_sys_user_role (user_id, role_id, status)
            VALUES (%s, %s, 1)
            ON DUPLICATE KEY UPDATE status=1
            """,
            (user_id, random.choice([2, 2, 3, 3, 3])),
        )
    conn.commit()
    cursor.close()
    print("Mocked system user roles in t_sys_user_role")


def mock_system_user_login(conn: pymysql.Connection, count: int = 100) -> None:
    """Insert mock login records."""
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM t_sys_user WHERE is_deleted = 0")
    users = [row[0] for row in cursor.fetchall()]
    for _ in range(count):
        user_id = random.choice(users)
        cursor.execute(
            """
            INSERT INTO t_sys_user_login 
            (user_id, token, expire_time, ip_address, user_agent, status)
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            (
                user_id, f"mock_token_{user_id}_{random.randint(100000, 999999)}",
                datetime.now() + timedelta(days=7),
                f"192.168.1.{random.randint(1, 255)}",
                random.choice(["Mozilla/5.0", "Chrome/120.0", "Safari/17.0"]),
                random.choice([1, 1, 1, 0]),
            ),
        )
    conn.commit()
    cursor.close()
    print(f"Mocked {count} login records in t_sys_user_login")


def mock_system_operation_log(conn: pymysql.Connection, count: int = 200) -> None:
    """Insert mock operation logs."""
    cursor = conn.cursor()
    if not table_exists(cursor, 't_sys_operation_log'):
        print("Table t_sys_operation_log does not exist, skipping...")
        cursor.close()
        return
    
    cursor.execute("SELECT id, username FROM t_sys_user WHERE is_deleted = 0")
    users = cursor.fetchall() or [(1, "admin")]
    
    modules = ["system", "user", "role", "menu", "permission", "dept", "job", "vendor", "economy", "business"]
    operations = ["create", "update", "delete", "query", "export", "import", "login", "logout"]
    methods = [
        "com.basenest.core.controller.system.SystemUserController.create",
        "com.basenest.core.controller.system.SystemUserController.update",
        "com.basenest.core.controller.system.SystemRoleController.delete",
        "com.basenest.core.controller.system.SystemMenuController.update",
        "com.basenest.core.controller.user.UserInfoController.create",
        "com.basenest.core.controller.user.UserInfoController.update",
        "com.basenest.core.controller.app.AppInfoController.delete",
        "com.basenest.core.controller.system.SystemDeptController.create",
    ]
    
    for _ in range(count):
        user_id, username = random.choice(users)
        result = '{"code": 200, "message": "success"}' if random.random() > 0.1 else '{"code": 500, "message": "error"}'
        cursor.execute(
            """
            INSERT INTO t_sys_operation_log 
            (user_id, username, module, operation, method, params, result,
             ip_address, user_agent, status, error_msg, duration_ms, create_time)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                user_id, username, random.choice(modules), random.choice(operations),
                random.choice(methods),
                f'{{"id": {random.randint(1, 100)}, "name": "test_{random.randint(1000, 9999)}"}}',
                result, f"192.168.1.{random.randint(1, 255)}",
                random.choice([
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
                    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36",
                ]),
                1 if '"code": 200' in result else 0,
                None if '"code": 200' in result else "Internal server error",
                random.randint(10, 5000), random_date(30),
            ),
        )
    conn.commit()
    cursor.close()
    print(f"Mocked {count} operation logs in t_sys_operation_log")


def mock_system_currency(conn: pymysql.Connection) -> None:
    """Insert mock fiat currency data."""
    cursor = conn.cursor()
    currencies = [
        (1, 'USD', '美元', 'US Dollar', '$'), (2, 'CNY', '人民币', 'Chinese Yuan', '¥'),
        (3, 'EUR', '欧元', 'Euro', '€'), (4, 'GBP', '英镑', 'British Pound', '£'),
        (5, 'JPY', '日元', 'Japanese Yen', '¥'), (6, 'KRW', '韩元', 'South Korean Won', '₩'),
        (7, 'HKD', '港币', 'Hong Kong Dollar', 'HK$'), (8, 'AUD', '澳元', 'Australian Dollar', 'A$'),
        (9, 'CAD', '加元', 'Canadian Dollar', 'C$'), (10, 'SGD', '新加坡元', 'Singapore Dollar', 'S$'),
    ]
    for currency in currencies:
        cursor.execute(
            """
            INSERT INTO t_sys_currency 
            (id, currency_code, currency_name, currency_name_en, symbol, status, is_deleted)
            VALUES (%s, %s, %s, %s, %s, 1, 0)
            ON DUPLICATE KEY UPDATE currency_name=VALUES(currency_name)
            """,
            currency,
        )
    conn.commit()
    cursor.close()
    print(f"Mocked {len(currencies)} currencies in t_sys_currency")


def mock_system_exchange_rate(conn: pymysql.Connection) -> None:
    """Insert mock exchange rate data."""
    cursor = conn.cursor()
    rates = [
        (1, 1, 1.0, 0.01), (2, 2, 1.0, 0.07), (3, 3, 1.0, 0.011), (4, 4, 1.0, 0.0095),
        (5, 5, 1.0, 1.5), (6, 6, 1.0, 13.5), (7, 7, 1.0, 0.078), (8, 8, 1.0, 0.015),
        (9, 9, 1.0, 0.0137), (10, 10, 1.0, 0.0135),
    ]
    for rate in rates:
        cursor.execute(
            """
            INSERT INTO t_sys_exchange_rate 
            (id, currency_id, credit_amount, fiat_amount, status, is_deleted)
            VALUES (%s, %s, %s, %s, 1, 0)
            ON DUPLICATE KEY UPDATE fiat_amount=VALUES(fiat_amount)
            """,
            rate,
        )
    conn.commit()
    cursor.close()
    print(f"Mocked {len(rates)} exchange rates in t_sys_exchange_rate")


def mock_system_dict_model_billing_unit(conn: pymysql.Connection) -> None:
    """Insert mock model billing unit dictionary data."""
    cursor = conn.cursor()
    units = [
        (1, 'chat', 'k_token', '千token', 'K Tokens', 1),
        (2, 'chat', 'token', 'token', 'Tokens', 2),
        (3, 'image', 'image', '张', 'Images', 1),
        (4, 'video', 'second', '秒', 'Seconds', 1),
        (5, 'audio', 'second', '秒', 'Seconds', 1),
    ]
    for unit in units:
        cursor.execute(
            """
            INSERT INTO t_sys_dict_model_billing_unit 
            (id, modality, code, name, name_en, sort_order, status, is_deleted)
            VALUES (%s, %s, %s, %s, %s, %s, 1, 0)
            ON DUPLICATE KEY UPDATE name=VALUES(name)
            """,
            unit,
        )
    conn.commit()
    cursor.close()
    print(f"Mocked {len(units)} billing units in t_sys_dict_model_billing_unit")


def mock_system_dict_model_type(conn: pymysql.Connection) -> None:
    """Insert mock model type dictionary data."""
    cursor = conn.cursor()
    if not table_exists(cursor, 't_sys_dict_model_type'):
        print("Table t_sys_dict_model_type does not exist, skipping...")
        cursor.close()
        return
    
    model_types = [
        (1, 'chat', '对话', 'Chat', '文本对话模型', 'Text conversation models', 1),
        (2, 'image', '图片', 'Image', '图像生成模型', 'Image generation models', 2),
        (3, 'audio', '音频', 'Audio', '音频处理模型', 'Audio processing models', 3),
        (4, 'video', '视频', 'Video', '视频生成模型', 'Video generation models', 4),
    ]
    for model_type in model_types:
        cursor.execute(
            """
            INSERT INTO t_sys_dict_model_type 
            (id, code, name, name_en, description, description_en, sort_order, status, is_deleted)
            VALUES (%s, %s, %s, %s, %s, %s, %s, 1, 0)
            ON DUPLICATE KEY UPDATE name=VALUES(name)
            """,
            model_type,
        )
    conn.commit()
    cursor.close()
    print(f"Mocked {len(model_types)} model types in t_sys_dict_model_type")


def mock_system_member_billing(conn: pymysql.Connection) -> None:
    """Insert mock member billing data."""
    cursor = conn.cursor()
    if not table_exists(cursor, 't_sys_member_billing'):
        print("Table t_sys_member_billing does not exist, skipping...")
        cursor.close()
        return
    
    cursor.execute("""
        SELECT id, code, duration_days, price, currency 
        FROM t_sys_dict_member_type 
        WHERE status = 1 AND is_deleted = 0
    """)
    member_types = cursor.fetchall()
    
    if not member_types:
        member_types = [
            (1, 'weekly', 7, 2.99, 'USD'),
            (2, 'monthly', 30, 9.99, 'USD'),
            (3, 'quarterly', 90, 24.99, 'USD'),
            (4, 'yearly', 365, 99.99, 'USD'),
        ]
    
    billing_configs = {
        'weekly': {'credits': 500, 'price': 2.99},
        'monthly': {'credits': 2000, 'price': 9.99},
        'quarterly': {'credits': 6000, 'price': 24.99},
        'yearly': {'credits': 25000, 'price': 99.99},
    }
    
    billing_id = 1
    for member_type_id, code, duration_days, price, currency in member_types:
        config = billing_configs.get(code, {'credits': 1000, 'price': price})
        cursor.execute(
            """
            INSERT INTO t_sys_member_billing 
            (id, member_type_id, member_type_code, currency_code, price, credit_amount, sort_order, status, is_deleted)
            VALUES (%s, %s, %s, %s, %s, %s, %s, 1, 0)
            ON DUPLICATE KEY UPDATE price=VALUES(price), credit_amount=VALUES(credit_amount)
            """,
            (billing_id, member_type_id, code, currency, config['price'], config['credits'], billing_id),
        )
        billing_id += 1
    
    conn.commit()
    cursor.close()
    print(f"Mocked {billing_id - 1} member billing records in t_sys_member_billing")


def mock_system_billing(conn: pymysql.Connection) -> None:
    """Insert mock system billing data (credit billing per model unit)."""
    cursor = conn.cursor()
    
    if not table_exists(cursor, 't_sys_billing'):
        print("Table t_sys_billing does not exist, skipping...")
        cursor.close()
        return
    
    # Check if required columns exist
    if not column_exists(cursor, 't_sys_billing', 'model_id'):
        print("Column model_id does not exist in t_sys_billing, skipping...")
        cursor.close()
        return
    if not column_exists(cursor, 't_sys_billing', 'billing_unit_id'):
        print("Column billing_unit_id does not exist in t_sys_billing, skipping...")
        cursor.close()
        return
    if not column_exists(cursor, 't_sys_billing', 'credit_amount'):
        print("Column credit_amount does not exist in t_sys_billing, skipping...")
        cursor.close()
        return
    
    # Get vendor-model pairs from ai_model table
    cursor.execute("""
        SELECT id, vendor_id, modality 
        FROM t_sys_ai_model 
        WHERE status = 1 AND is_deleted = 0
    """)
    models = cursor.fetchall()
    
    # Get billing units
    cursor.execute("""
        SELECT id, modality, code 
        FROM t_sys_dict_model_billing_unit 
        WHERE status = 1 AND is_deleted = 0
    """)
    units = cursor.fetchall()
    unit_map = {}
    for unit_id, modality, code in units:
        if modality not in unit_map:
            unit_map[modality] = []
        unit_map[modality].append((unit_id, code))
    
    billing_configs = {
        'chat': {'k_token': (0.5, 5.0), 'token': (0.001, 0.005)},
        'image': {'image': (1.0, 10.0)},
        'video': {'second': (0.1, 2.0)},
        'audio': {'second': (0.01, 0.1)},
    }
    
    billing_id = 1
    for model_id, vendor_id, modality in models:
        if modality in unit_map:
            for unit_id, unit_code in unit_map[modality]:
                if modality in billing_configs and unit_code in billing_configs[modality]:
                    min_credit, max_credit = billing_configs[modality][unit_code]
                    credit_amount = round(random.uniform(min_credit, max_credit), 4)
                    
                    cursor.execute(
                        """
                        INSERT INTO t_sys_billing 
                        (id, vendor_id, model_id, billing_unit_id, credit_amount, status, is_deleted)
                        VALUES (%s, %s, %s, %s, %s, 1, 0)
                        ON DUPLICATE KEY UPDATE credit_amount=VALUES(credit_amount)
                        """,
                        (billing_id, vendor_id, model_id, unit_id, credit_amount),
                    )
                    billing_id += 1
    
    conn.commit()
    cursor.close()
    print(f"Mocked {billing_id - 1} billing records in t_sys_billing")


def mock_ai_model_billing(conn: pymysql.Connection) -> None:
    """Insert mock AI model billing data (vendor model fiat price)."""
    cursor = conn.cursor()
    
    if not table_exists(cursor, 't_sys_ai_model_billing'):
        print("Table t_sys_ai_model_billing does not exist, skipping...")
        cursor.close()
        return
    
    # Check if required columns exist
    if not column_exists(cursor, 't_sys_ai_model_billing', 'currency_id'):
        print("Column currency_id does not exist in t_sys_ai_model_billing, skipping...")
        cursor.close()
        return
    if not column_exists(cursor, 't_sys_ai_model_billing', 'fiat_price'):
        print("Column fiat_price does not exist in t_sys_ai_model_billing, skipping...")
        cursor.close()
        return
    
    # Get vendor-model pairs from ai_model table
    cursor.execute("""
        SELECT id, vendor_id, modality 
        FROM t_sys_ai_model 
        WHERE status = 1 AND is_deleted = 0
    """)
    models = cursor.fetchall()
    
    # Get currencies (USD is id=1)
    cursor.execute("SELECT id FROM t_sys_currency WHERE is_deleted = 0")
    currencies = [row[0] for row in cursor.fetchall()]
    default_currency = currencies[0] if currencies else 1
    
    price_configs = {
        'chat': (0.0001, 0.015), 'image': (0.01, 0.08),
        'video': (0.05, 0.4), 'audio': (0.0001, 0.0005),
    }
    
    billing_id = 1
    for model_id, vendor_id, modality in models:
        if modality in price_configs:
            min_price, max_price = price_configs[modality]
            fiat_price = round(random.uniform(min_price, max_price), 8)
            
            cursor.execute(
                """
                INSERT INTO t_sys_ai_model_billing 
                (id, vendor_id, model_id, currency_id, fiat_price, status, is_deleted)
                VALUES (%s, %s, %s, %s, %s, 1, 0)
                ON DUPLICATE KEY UPDATE fiat_price=VALUES(fiat_price)
                """,
                (billing_id, vendor_id, model_id, default_currency, fiat_price),
            )
            billing_id += 1
    
    conn.commit()
    cursor.close()
    print(f"Mocked {billing_id - 1} model billing records in t_sys_ai_model_billing")


# Main execution
def main() -> None:
    """Run all mock data generators."""
    print("=" * 50)
    print("Starting mock data generation...")
    print("=" * 50)
    
    print("\n[basenest-service]")
    service_conn = get_connection("service")
    try:
        mock_tenant_info(service_conn, count=10)
        mock_app_info(service_conn)
        mock_user_info(service_conn, count=50)
        mock_tenant_user(service_conn)
        mock_user_llm_usage(service_conn, count=200)
        mock_user_llm_integral(service_conn)
        mock_user_member(service_conn)
        mock_user_member_recharge_record(service_conn, count=50)
        mock_user_integral_recharge_record(service_conn, count=80)
        mock_service_model_call_record(service_conn, count=150)
    finally:
        service_conn.close()
    
    print("\n[basenest-system]")
    system_conn = get_connection("system")
    try:
        mock_system_user(system_conn, count=20)
        mock_system_user_role(system_conn)
        mock_system_user_login(system_conn, count=100)
        mock_system_operation_log(system_conn, count=200)
        mock_system_currency(system_conn)
        mock_system_exchange_rate(system_conn)
        mock_system_dict_model_billing_unit(system_conn)
        mock_system_dict_model_type(system_conn)
        mock_system_member_billing(system_conn)
        mock_system_billing(system_conn)
        mock_ai_model_billing(system_conn)
    finally:
        system_conn.close()
    
    print("\n" + "=" * 50)
    print("Mock data generation completed!")
    print("=" * 50)


if __name__ == "__main__":
    main()