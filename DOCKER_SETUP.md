# 🐳 Docker Development Environment Setup

## نظرة عامة

بيئة التطوير المتكاملة لمشروع To-Do App باستخدام Docker، تشمل جميع الخدمات المطلوبة للتطوير المحلي.

## 📦 الخدمات المتاحة

### خدمات أساسية
- **PostgreSQL Database** (port 5432) - قاعدة البيانات الرئيسية
- **Redis Cache** (port 6379) - التخزين المؤقت والـ sessions
- **Backend API** (port 8000) - Node.js/Express.js API server
- **Frontend Web** (port 3000) - React.js web application
- **Nginx Proxy** (port 80/443) - Reverse proxy وLoad balancing

### أدوات المراقبة
- **pgAdmin** (port 8080) - إدارة قاعدة البيانات
- **Redis Commander** (port 8081) - إدارة Redis
- **Prometheus** (port 9090) - مراقبة الأداء
- **Grafana** (port 3001) - لوحات المراقبة
- **MailHog** (port 8025) - اختبار البريد الإلكتروني

## 🚀 التشغيل السريع

### التشغيل التلقائي (الطريقة المفضلة)
```bash
# تشغيل البيئة التطويرية كاملة
./scripts/dev-setup.sh start

# عرض الحالة
./scripts/dev-setup.sh status

# إيقاف البيئة
./scripts/dev-setup.sh stop
```

### التشغيل اليدوي
```bash
# تشغيل جميع الخدمات
docker-compose up -d

# تشغيل خدمات محددة
docker-compose up -d db redis backend

# مراقبة logs
docker-compose logs -f backend
```

## 🔧 الإعداد المفصل

### 1. متطلبات النظام
```bash
# التحقق من المتطلبات
./scripts/dev-setup.sh check
```

**المطلوب:**
- Docker 20.10+
- Docker Compose 2.0+
- 4GB RAM متاحة للـ containers
- 10GB مساحة فارغة على القرص

### 2. ملفات التكوين
```bash
# إنشاء ملفات .env تلقائياً
./scripts/dev-setup.sh setup
```

أو يدوياً:

**backend/.env:**
```env
NODE_ENV=development
PORT=8000
DB_HOST=db
DB_PORT=5432
DB_NAME=todo_app_dev
DB_USER=todo_admin
DB_PASSWORD=todo_secure_2026
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=redis_secure_2026
JWT_SECRET=jwt_super_secure_secret_2026
```

**frontend/.env:**
```env
VITE_APP_ENV=development
VITE_API_BASE_URL=http://localhost:8000/api
VITE_WS_URL=ws://localhost:8000
VITE_APP_NAME=Todo App
VITE_DEBUG=true
```

### 3. تشغيل الخدمات
```bash
# الطريقة السريعة
./scripts/dev-setup.sh start

# أو يدوياً
docker-compose up -d --build
```

## 🌐 عناوين الخدمات

### التطبيقات الرئيسية
- **Frontend Web App**: http://localhost:3000
- **Backend API**: http://localhost:8000/api
- **API Documentation**: http://localhost:8000/docs
- **Nginx Proxy**: http://localhost

### أدوات الإدارة
- **pgAdmin**: http://localhost:8080
  - Email: `admin@todoapp.dev`
  - Password: `pgadmin_secure_2026`
- **Redis Commander**: http://localhost:8081
- **Prometheus**: http://localhost:9090
- **Grafana**: http://localhost:3001
  - Username: `admin`
  - Password: `grafana_secure_2026`
- **MailHog**: http://localhost:8025

## 🔍 مراقبة الخدمات

### عرض الحالة
```bash
# حالة الخدمات
./scripts/dev-setup.sh status

# مراقبة logs
./scripts/dev-setup.sh logs

# logs لخدمة محددة
./scripts/dev-setup.sh logs backend
```

### فحص الـ Health Checks
```bash
# فحص قاعدة البيانات
docker-compose exec db pg_isready -U todo_admin -d todo_app_dev

# فحص Redis
docker-compose exec redis redis-cli -a redis_secure_2026 ping

# فحص Backend API
curl http://localhost:8000/api/health

# فحص Frontend
curl http://localhost:3000
```

## 🛠️ إدارة البيانات

### قاعدة البيانات
```bash
# الاتصال بقاعدة البيانات
docker-compose exec db psql -U todo_admin -d todo_app_dev

# أخذ نسخة احتياطية
docker-compose exec db pg_dump -U todo_admin todo_app_dev > backup.sql

# استعادة نسخة احتياطية
docker-compose exec -T db psql -U todo_admin -d todo_app_dev < backup.sql
```

### Redis
```bash
# الاتصال بـ Redis
docker-compose exec redis redis-cli -a redis_secure_2026

# مسح cache
docker-compose exec redis redis-cli -a redis_secure_2026 FLUSHALL
```

## 🧪 اختبار البيئة

### اختبارات سريعة
```bash
# اختبار connectivity
curl -f http://localhost:8000/api/health
curl -f http://localhost:3000

# اختبار قاعدة البيانات
docker-compose exec db psql -U todo_admin -d todo_app_dev -c "SELECT version();"

# اختبار Redis
docker-compose exec redis redis-cli -a redis_secure_2026 ping
```

### تشغيل اختبارات شاملة (عندما يكون الكود جاهز)
```bash
# اختبارات Backend
docker-compose exec backend npm test

# اختبارات Frontend
docker-compose exec frontend npm test

# اختبارات API Integration
docker-compose run --rm newman run /etc/newman/api-tests.json
```

## 🔄 إدارة التطوير

### تحديث Dependencies
```bash
# تحديث Backend
docker-compose exec backend npm update

# تحديث Frontend
docker-compose exec frontend npm update

# إعادة بناء الـ images
docker-compose build --no-cache
```

### إعادة تشغيل خدمة واحدة
```bash
# إعادة تشغيل Backend
docker-compose restart backend

# إعادة تشغيل Frontend
docker-compose restart frontend
```

## 🧹 تنظيف البيئة

### تنظيف أساسي
```bash
# إيقاف الخدمات
./scripts/dev-setup.sh stop

# إعادة تشغيل
./scripts/dev-setup.sh restart
```

### تنظيف شامل
```bash
# تنظيف كامل (سيحذف البيانات!)
./scripts/dev-setup.sh clean

# تنظيف يدوي
docker-compose down -v --remove-orphans
docker system prune -a
```

## 🚨 استكشاف الأخطاء

### مشاكل شائعة وحلولها

#### خطأ في port conflicts
```bash
# إيقاف خدمات تستخدم نفس الـ ports
sudo lsof -i :3000
sudo lsof -i :8000
sudo lsof -i :5432

# تغيير ports في docker-compose.yml
```

#### مشاكل في الذاكرة
```bash
# زيادة memory للـ Docker
# في Docker Desktop: Settings > Resources > Memory

# تقليل استهلاك memory
docker-compose up -d --scale backend=1 --scale frontend=1
```

#### مشاكل في البيانات
```bash
# إعادة تهيئة قاعدة البيانات
docker-compose down -v
docker volume rm mobile-to-do-app_postgres_data
docker-compose up -d db
```

### عرض معلومات تشخيصية
```bash
# معلومات Docker
docker info
docker version

# استهلاك الموارد
docker stats

# معلومات الشبكة
docker network inspect mobile-to-do-app_todo_network
```

## 📚 ملفات التكوين المهمة

```
config/
├── nginx/
│   └── nginx.dev.conf          # تكوين Nginx للتطوير
├── prometheus/
│   └── prometheus.yml          # تكوين Prometheus
├── grafana/                    # تكوين Grafana dashboards
├── development/                # متغيرات البيئة للتطوير
├── staging/                    # متغيرات البيئة للـ staging
└── production/                 # متغيرات البيئة للإنتاج
```

## 🔐 معلومات الأمان (للتطوير فقط)

### كلمات المرور الافتراضية
- **PostgreSQL**: `todo_secure_2026`
- **Redis**: `redis_secure_2026`
- **pgAdmin**: `pgadmin_secure_2026`
- **Grafana**: `grafana_secure_2026`
- **JWT Secret**: `jwt_super_secure_secret_2026`

⚠️ **تحذير**: هذه كلمات مرور للتطوير فقط. يجب تغييرها في البيئة الإنتاجية!

## 📞 الحصول على المساعدة

```bash
# عرض الأوامر المتاحة
./scripts/dev-setup.sh help

# عرض logs لاستكشاف المشاكل
./scripts/dev-setup.sh logs [service-name]

# التواصل مع فريق DevOps للمساعدة
```

---

**آخر تحديث**: 23 مارس 2026
**المسؤول**: فريق DevOps