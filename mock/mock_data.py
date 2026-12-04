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
        # If user has multiple tenants, keep the first one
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


# basenest-service database mocks
def mock_user_info(conn: pymysql.Connection, count: int = 50) -> None:
    """Insert mock user data. About 70% with tenant, 30% without tenant."""
    cursor = conn.cursor()
    usernames = set()
    # Get existing tenant ids for assignment
    cursor.execute("SELECT id FROM t_tenant_info WHERE is_deleted = 0")
    tenant_ids = [row[0] for row in cursor.fetchall()]
    
    for i in range(2, count + 2):  # Start from 2, admin is 1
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
        status = random.choice([1, 1, 1, 0])  # 75% active
        source = random.choice(["web", "tauri", "ios", "android"])
        last_login = random_date(30) if status == 1 else None
        # 70% users have a tenant, 30% have no tenant (tenant_id = 0)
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
                "$2a$10$TotG3xHI4b9K3Ql0SZCcPuu47DPvDZjYj3q3WI35VnWEepo96AJZe",  # Admin@123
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
        # If user has a tenant, also create tenant-user relation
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
    print(f"Mocked {count} users in t_user_info (70% with tenant, 30% without tenant)")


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
                i,
                name,
                name_en,
                code,
                f"联系人{i}",
                random_phone(),
                random.choice([1, 1, 1, 0]),
                datetime.now() + timedelta(days=random.randint(30, 365)),
            ),
        )
    conn.commit()
    cursor.close()
    print(f"Mocked {min(count, len(tenants))} tenants in t_tenant_info")


def mock_tenant_user(conn: pymysql.Connection) -> None:
    """Insert mock tenant-user relations for users that don't have one yet."""
    cursor = conn.cursor()
    # Get users without tenant relation
    cursor.execute("""
        SELECT u.id FROM t_user_info u 
        WHERE u.is_deleted = 0 
        AND u.id > 1
        AND NOT EXISTS (
            SELECT 1 FROM t_tenant_user tu 
            WHERE tu.user_id = u.id AND tu.status = 1
        )
        LIMIT 20
    """)
    users_without_tenant = [row[0] for row in cursor.fetchall()]
    
    cursor.execute("SELECT id FROM t_tenant_info WHERE is_deleted = 0")
    tenants = [row[0] for row in cursor.fetchall()]
    
    # Assign tenant to about half of the users without tenant
    for user_id in users_without_tenant[:len(users_without_tenant)//2]:
        if tenants:
            tenant_id = random.choice(tenants)
            cursor.execute(
                """
                INSERT INTO t_tenant_user 
                (tenant_id, user_id, is_owner, status)
                VALUES (%s, %s, %s, 1)
                ON DUPLICATE KEY UPDATE status=1
                """,
                (tenant_id, user_id, random.choice([0, 1])),
            )
    conn.commit()
    cursor.close()
    print("Mocked additional tenant-user relations in t_tenant_user")


def mock_user_llm_usage(conn: pymysql.Connection, count: int = 200) -> None:
    """Insert mock LLM usage records."""
    cursor = conn.cursor()
    # Get user-tenant mapping from relation table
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
    # Get app ids for application_id field
    cursor.execute("SELECT id FROM t_app_info WHERE is_deleted = 0")
    app_ids = [row[0] for row in cursor.fetchall()]
    default_app_id = app_ids[0] if app_ids else 1
    
    for _ in range(count):
        user_id = random.choice(user_ids)
        tenant_id = user_tenant_map.get(user_id, 0)  # 0 if no tenant
        kind = random.choice(kinds)
        provider = random.choice(providers)
        model = random.choice(models[kind])
        tokens = random.randint(100, 100000) if kind == "chat" else random.randint(1, 100)
        usage_type = random.choice(["input", "output"]) if kind == "chat" else None
        duration = random.randint(100, 30000)
        success = random.choice([1, 1, 1, 1, 0])  # 80% success rate
        application_id = random.choice(app_ids) if app_ids else default_app_id
        cursor.execute(
            """
            INSERT INTO t_user_llm_usage 
            (user_id, tenant_id, application_id, kind, provider_code, model_id, tokens, 
             usage_type, duration_ms, success, request_id, created_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                user_id,
                tenant_id,
                application_id,
                kind,
                provider,
                model,
                tokens,
                usage_type,
                duration,
                success,
                f"req-{random.randint(100000, 999999)}",
                random_date(90),
            ),
        )
    conn.commit()
    cursor.close()
    print(f"Mocked {count} LLM usage records in t_user_llm_usage")


def mock_user_llm_integral(conn: pymysql.Connection) -> None:
    """Insert mock user integral data."""
    cursor = conn.cursor()
    # Get user-tenant mapping from relation table
    user_tenant_map = get_user_tenant_map(cursor)
    user_ids = list(user_tenant_map.keys()) if user_tenant_map else [1]
    
    for user_id in user_ids:
        tenant_id = user_tenant_map.get(user_id, 0)
        integral = random.randint(0, 100000)
        total_recharge = integral + random.randint(0, 50000)
        total_consume = total_recharge - integral
        cursor.execute(
            """
            INSERT INTO t_user_llm_integral 
            (user_id, tenant_id, integral, total_recharge, total_consume,
             first_recharge_time, last_recharge_time, status)
            VALUES (%s, %s, %s, %s, %s, %s, %s, 1)
            ON DUPLICATE KEY UPDATE 
            integral=VALUES(integral),
            total_recharge=VALUES(total_recharge),
            total_consume=VALUES(total_consume)
            """,
            (
                user_id,
                tenant_id,
                integral,
                total_recharge,
                total_consume,
                random_date(365),
                random_date(30),
            ),
        )
    conn.commit()
    cursor.close()
    print("Mocked user integrals in t_user_llm_integral")


def mock_user_member(conn: pymysql.Connection) -> None:
    """Insert mock user member data."""
    cursor = conn.cursor()
    # Get user-tenant mapping from relation table
    user_tenant_map = get_user_tenant_map(cursor)
    user_ids = list(user_tenant_map.keys()) if user_tenant_map else [1]
    
    for user_id in user_ids:
        tenant_id = user_tenant_map.get(user_id, 0)
        # 60% users are members
        if random.random() < 0.6:
            expire_at = int((datetime.now() + timedelta(days=random.randint(1, 365))).timestamp())
        else:
            expire_at = 0
        cursor.execute(
            """
            INSERT INTO t_user_member 
            (user_id, tenant_id, expire_at, status)
            VALUES (%s, %s, %s, 1)
            ON DUPLICATE KEY UPDATE expire_at=VALUES(expire_at)
            """,
            (user_id, tenant_id, expire_at),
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
    platforms = ["windows", "macos", "linux", "ios", "android", "web"]
    app_types = ["desktop", "mobile", "web", "cli", "service"]
    for i, (app_key, code, name, desc) in enumerate(apps, 1):
        cursor.execute(
            """
            INSERT INTO t_app_info 
            (id, app_key, code, name, name_en, description, description_en,
             platform, app_type, status, is_public)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 1, 1)
            ON DUPLICATE KEY UPDATE name=VALUES(name)
            """,
            (
                i,
                app_key,
                code,
                name,
                name,
                desc,
                f"{name} Application",
                random.choice(platforms),
                random.choice(app_types),
            ),
        )
    conn.commit()
    cursor.close()
    print(f"Mocked {len(apps)} apps in t_app_info")


def mock_user_member_recharge_record(conn: pymysql.Connection, count: int = 50) -> None:
    """Insert mock member recharge records."""
    cursor = conn.cursor()
    
    # Check if table exists
    if not table_exists(cursor, 't_user_member_recharge_record'):
        print("Table t_user_member_recharge_record does not exist, skipping...")
        cursor.close()
        return
    
    # Get user-tenant mapping from relation table
    user_tenant_map = get_user_tenant_map(cursor)
    user_ids = list(user_tenant_map.keys()) if user_tenant_map else [1]
    
    # Get member type dict for member_type_id
    cursor.execute("""
        SELECT id, duration_days, price, currency 
        FROM `basenest-system`.t_sys_dict_member_type 
        WHERE status = 1 AND is_deleted = 0
    """)
    member_types = cursor.fetchall()
    if not member_types:
        # Fallback if no dict data
        member_types = [(1, 7, 2.99, 'USD'), (2, 30, 9.99, 'USD'), (3, 90, 24.99, 'USD'), (4, 365, 99.99, 'USD')]
    
    payment_methods = ["stripe", "paypal", "alipay", "wechat", "bank_transfer"]
    
    for i in range(count):
        record_no = f"MRC-{datetime.now().strftime('%Y%m%d')}-{i+1:06d}"
        user_id = random.choice(user_ids)
        tenant_id = user_tenant_map.get(user_id, 0)
        member_type_id, duration_days, price, currency = random.choice(member_types)
        payment_method = random.choice(payment_methods)
        transaction_id = f"txn_{random.randint(100000, 999999)}"
        status = random.choice([1, 1, 1, 0, 2])  # 60% success, 20% pending, 20% failed
        
        cursor.execute(
            """
            INSERT INTO t_user_member_recharge_record 
            (record_no, user_id, tenant_id, member_type_id, duration_days, amount, currency,
             payment_method, transaction_id, status, is_deleted, create_time)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 0, %s)
            ON DUPLICATE KEY UPDATE status=VALUES(status)
            """,
            (
                record_no,
                user_id,
                tenant_id,
                member_type_id,
                duration_days,
                price,
                currency,
                payment_method,
                transaction_id,
                status,
                random_date(180),
            ),
        )
    conn.commit()
    cursor.close()
    print(f"Mocked {count} member recharge records in t_user_member_recharge_record")


def mock_user_integral_recharge_record(conn: pymysql.Connection, count: int = 80) -> None:
    """Insert mock integral recharge records."""
    cursor = conn.cursor()
    
    # Check if table exists
    if not table_exists(cursor, 't_user_integral_recharge_record'):
        print("Table t_user_integral_recharge_record does not exist, skipping...")
        cursor.close()
        return
    
    # Get user-tenant mapping from relation table
    user_tenant_map = get_user_tenant_map(cursor)
    user_ids = list(user_tenant_map.keys()) if user_tenant_map else [1]
    
    payment_methods = ["stripe", "paypal", "alipay", "wechat", "bank_transfer"]
    integral_packages = [100, 500, 1000, 5000, 10000, 50000]
    price_per_100 = 1.0  # $1 per 100 credits
    
    for i in range(count):
        record_no = f"IRC-{datetime.now().strftime('%Y%m%d')}-{i+1:06d}"
        user_id = random.choice(user_ids)
        tenant_id = user_tenant_map.get(user_id, 0)
        integral = random.choice(integral_packages)
        amount = round(integral / 100 * price_per_100, 2)
        payment_method = random.choice(payment_methods)
        transaction_id = f"txn_{random.randint(100000, 999999)}"
        status = random.choice([1, 1, 1, 0, 2])  # 60% success, 20% pending, 20% failed
        
        cursor.execute(
            """
            INSERT INTO t_user_integral_recharge_record 
            (record_no, user_id, tenant_id, integral, amount, currency,
             payment_method, transaction_id, status, is_deleted, create_time)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 0, %s)
            ON DUPLICATE KEY UPDATE status=VALUES(status)
            """,
            (
                record_no,
                user_id,
                tenant_id,
                integral,
                amount,
                "USD",
                payment_method,
                transaction_id,
                status,
                random_date(180),
            ),
        )
    conn.commit()
    cursor.close()
    print(f"Mocked {count} integral recharge records in t_user_integral_recharge_record")


def mock_service_model_call_record(conn: pymysql.Connection, count: int = 150) -> None:
    """Insert mock model call records."""
    cursor = conn.cursor()
    
    # Check if table exists
    if not table_exists(cursor, 't_service_model_call_record'):
        print("Table t_service_model_call_record does not exist, skipping...")
        cursor.close()
        return
    
    # Get user-tenant mapping from relation table
    user_tenant_map = get_user_tenant_map(cursor)
    user_ids = list(user_tenant_map.keys()) if user_tenant_map else [1]
    
    # Get app ids
    cursor.execute("SELECT id FROM t_app_info WHERE is_deleted = 0")
    app_ids = [row[0] for row in cursor.fetchall()]
    default_app_id = app_ids[0] if app_ids else 1
    
    # Model configurations: modality -> billing_unit -> price range
    model_configs = {
        "chat": {"unit": "k_token", "min_price": 0.0001, "max_price": 0.015, "usage_range": (1, 100)},
        "image": {"unit": "image", "min_price": 0.01, "max_price": 0.08, "usage_range": (1, 10)},
        "video": {"unit": "second", "min_price": 0.05, "max_price": 0.4, "usage_range": (5, 60)},
        "audio": {"unit": "second", "min_price": 0.0001, "max_price": 0.0005, "usage_range": (10, 300)},
    }
    
    # Vendor and model mapping (simplified)
    vendor_models = {
        1: [1, 2],      # OpenAI: gpt-4o, o1
        2: [3, 4],      # Anthropic: claude-sonnet-4, claude-opus-4
        3: [5],         # Google: gemini-2.5-pro
        4: [6, 7],      # DeepSeek: deepseek-chat, deepseek-reasoner
        15: [11],       # Alibaba: qwen-max
        23: [15, 16],   # Seedance: seedance-2-0, seedance-2-0-fast
        24: [17, 18],   # Wan: wan2.6-i2v, wan2.2-i2v-plus
        26: [20, 21],   # Veo: veo-3-1, veo-3-1-fast
        34: [29],       # Seedream: seedream-4-0
        35: [30],       # WanImage: wan-image
        40: [35],       # QwenTts: qwen-tts
    }
    
    for i in range(count):
        user_id = random.choice(user_ids)
        tenant_id = user_tenant_map.get(user_id, 0)
        
        # Random modality
        modality = random.choice(list(model_configs.keys()))
        config = model_configs[modality]
        
        # Random vendor and model
        vendor_id = random.choice(list(vendor_models.keys()))
        model_id = random.choice(vendor_models[vendor_id])
        
        # Random usage
        usage_value = random.randint(*config["usage_range"])
        unit_price = round(random.uniform(config["min_price"], config["max_price"]), 8)
        total_cost = round(usage_value * unit_price, 8)
        credit_cost = usage_value  # 1:1 credit ratio
        
        application_id = random.choice(app_ids) if app_ids else default_app_id
        success = random.choice([1, 1, 1, 1, 0])  # 80% success rate
        request_id = f"req-{random.randint(100000, 999999)}"
        call_time = random_date(90)
        
        cursor.execute(
            """
            INSERT INTO t_service_model_call_record 
            (user_id, tenant_id, application_id, vendor_id, model_id, modality,
             billing_unit, usage_value, unit_price_usd, total_cost_usd, credit_cost,
             success, request_id, call_time, status, is_deleted)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 1, 0)
            """,
            (
                user_id,
                tenant_id,
                application_id,
                vendor_id,
                model_id,
                modality,
                config["unit"],
                usage_value,
                unit_price,
                total_cost,
                credit_cost,
                success,
                request_id,
                call_time,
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
    for i in range(2, count + 2):  # Start from 2, admin is 1
        username = f"sysuser{i:03d}"
        nickname = f"系统用户{i:03d}"
        dept = random.choice(departments)
        job_title = random.choice(job_titles)
        status = random.choice([1, 1, 1, 0])
        cursor.execute(
            """
            INSERT INTO t_sys_user 
            (username, password, nickname, nickname_en, real_name, email, phone,
             dept, job_title, is_super, status, last_login_time)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 0, %s, %s)
            ON DUPLICATE KEY UPDATE nickname=VALUES(nickname)
            """,
            (
                username,
                "$2a$10$TotG3xHI4b9K3Ql0SZCcPuu47DPvDZjYj3q3WI35VnWEepo96AJZe",
                nickname,
                f"System User {i:03d}",
                f"用户{i:03d}",
                random_email(username),
                random_phone(),
                dept,
                job_title,
                status,
                random_date(30) if status == 1 else None,
            ),
        )
    conn.commit()
    cursor.close()
    print(f"Mocked {count} system users in t_sys_user")


def mock_system_user_role(conn: pymysql.Connection) -> None:
    """Assign roles to system users."""
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM t_sys_user WHERE is_deleted = 0 AND id > 1")
    users = [row[0] for row in cursor.fetchall()]
    for user_id in users:
        # Assign random role (1=SUPER_ADMIN, 2=ADMIN, 3=USER)
        role_id = random.choice([2, 2, 3, 3, 3])  # More admins and users
        cursor.execute(
            """
            INSERT INTO t_sys_user_role (user_id, role_id, status)
            VALUES (%s, %s, 1)
            ON DUPLICATE KEY UPDATE status=1
            """,
            (user_id, role_id),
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
        token = f"mock_token_{user_id}_{random.randint(100000, 999999)}"
        expire_time = datetime.now() + timedelta(days=7)
        cursor.execute(
            """
            INSERT INTO t_sys_user_login 
            (user_id, token, expire_time, ip_address, user_agent, status)
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            (
                user_id,
                token,
                expire_time,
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
    
    # Check if table exists
    if not table_exists(cursor, 't_sys_operation_log'):
        print("Table t_sys_operation_log does not exist, skipping...")
        cursor.close()
        return
    
    cursor.execute("SELECT id, username FROM t_sys_user WHERE is_deleted = 0")
    users = cursor.fetchall()
    if not users:
        users = [(1, "admin")]
    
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
        module = random.choice(modules)
        operation = random.choice(operations)
        method = random.choice(methods)
        params = f'{{"id": {random.randint(1, 100)}, "name": "test_{random.randint(1000, 9999)}"}}'
        result = '{"code": 200, "message": "success"}' if random.random() > 0.1 else '{"code": 500, "message": "error"}'
        ip_address = f"192.168.1.{random.randint(1, 255)}"
        user_agent = random.choice([
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36",
        ])
        status = 1 if '"code": 200' in result else 0
        error_msg = None if status == 1 else "Internal server error"
        duration_ms = random.randint(10, 5000)
        
        cursor.execute(
            """
            INSERT INTO t_sys_operation_log 
            (user_id, username, module, operation, method, params, result,
             ip_address, user_agent, status, error_msg, duration_ms, create_time)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                user_id,
                username,
                module,
                operation,
                method,
                params,
                result,
                ip_address,
                user_agent,
                status,
                error_msg,
                duration_ms,
                random_date(30),
            ),
        )
    conn.commit()
    cursor.close()
    print(f"Mocked {count} operation logs in t_sys_operation_log")


# Main execution
def main() -> None:
    """Run all mock data generators."""
    print("=" * 50)
    print("Starting mock data generation...")
    print("=" * 50)
    
    # Mock basenest-service database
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
    
    # Mock basenest-system database
    print("\n[basenest-system]")
    system_conn = get_connection("system")
    try:
        mock_system_user(system_conn, count=20)
        mock_system_user_role(system_conn)
        mock_system_user_login(system_conn, count=100)
        mock_system_operation_log(system_conn, count=200)
    finally:
        system_conn.close()
    
    print("\n" + "=" * 50)
    print("Mock data generation completed!")
    print("=" * 50)


if __name__ == "__main__":
    main()