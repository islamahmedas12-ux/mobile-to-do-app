# 🚀 دليل CI/CD للتطبيق - CI/CD Pipeline Guide

هذا الدليل يوضح كيفية عمل نظام التكامل المستمر والنشر المستمر (CI/CD) للمشروع باستخدام GitHub Actions.

## 📋 جدول المحتويات

- [نظرة عامة](#نظرة-عامة)
- [Workflows المتاحة](#workflows-المتاحة)
- [متغيرات البيئة المطلوبة](#متغيرات-البيئة-المطلوبة)
- [مراحل CI/CD](#مراحل-cicd)
- [النشر](#النشر)
- [المراقبة](#المراقبة)
- [استكشاف الأخطاء](#استكشاف-الأخطاء)

---

## 🎯 نظرة عامة

نظام CI/CD يتضمن المراحل التالية:
1. **🔍 فحص جودة الكود** - Linting, formatting, type checking
2. **🔒 فحص الأمان** - Security vulnerability scanning
3. **🧪 الاختبارات** - Unit tests, integration tests
4. **🏗️ البناء** - Build applications
5. **🐳 بناء Docker images** - Container images for deployment
6. **🚀 النشر** - Deploy to staging/production
7. **📊 المراقبة** - Post-deployment monitoring

---

## 📁 Workflows المتاحة

### 1. 🚀 CI/CD Pipeline الأساسي
**الملف:** `.github/workflows/ci-cd.yml`

**المشغلات:**
- Push إلى branches: `main`, `develop`, `feature/**`, `hotfix/**`
- Pull Requests إلى `main` أو `develop`
- Manual workflow dispatch

**المراحل:**
- Code Quality & Type Safety
- Security Scanning
- Unit & Integration Tests
- Build Applications
- Docker Build & Push
- Deployment (Staging/Production)
- Post-Deployment Monitoring

### 2. 🔒 فحص الأمان
**الملف:** `.github/workflows/security-scan.yml`

**المشغلات:**
- Push إلى `main` أو `develop`
- Pull Requests
- Scheduled daily at 2 AM UTC
- Manual workflow dispatch

**الفحوصات:**
- NPM Audit for vulnerabilities
- Snyk security scanning
- CodeQL static analysis
- Docker image security (Trivy)
- Secrets scanning (TruffleHog)
- License compliance checking
- OWASP ZAP security testing

### 3. ⚡ اختبارات الأداء
**الملف:** `.github/workflows/performance-test.yml`

**المشغلات:**
- Push إلى `main` أو `develop`
- Pull Requests
- Scheduled weekly on Sundays at 3 AM UTC
- Manual workflow dispatch

**الاختبارات:**
- Lighthouse performance audit (Frontend)
- Load testing with Artillery (Backend)
- Database performance testing
- Performance reporting

---

## 🔧 متغيرات البيئة المطلوبة

### GitHub Secrets
يجب إضافة هذه المتغيرات في GitHub Repository Settings > Secrets:

```bash
# Container Registry
GITHUB_TOKEN                # (Automatic - لا يحتاج إعداد)

# Security Scanning
SNYK_TOKEN                  # Snyk authentication token
LHCI_GITHUB_APP_TOKEN      # Lighthouse CI GitHub App token

# Notifications
SLACK_WEBHOOK              # Slack webhook URL for notifications

# External Services
SENTRY_DSN                 # Sentry error tracking DSN (optional)
```

### Environment Files
```bash
# Production
.env.production

# Staging
.env.staging
```

---

## 🔄 مراحل CI/CD

### المرحلة 1: 🔍 فحص جودة الكود
```yaml
# يتم تشغيلها على كل package (backend, frontend, mobile)
- ESLint checking
- Prettier formatting check
- TypeScript type checking
```

**ترتيب التنفيذ:**
1. Checkout code
2. Setup Node.js with caching
3. Install dependencies
4. Run quality checks

### المرحلة 2: 🔒 فحص الأمان
```yaml
- NPM Audit (high severity)
- Snyk vulnerability scanning
- CodeQL static analysis
- Secrets detection
```

**الإعدادات:**
- يتم تشغيل Snyk فقط إذا لم يكن المستخدم `dependabot`
- النتائج يتم رفعها إلى GitHub Security tab
- التنبيهات ترسل إلى Slack عند فشل الفحص

### المرحلة 3: 🧪 الاختبارات
```yaml
Services:
  - PostgreSQL 15
  - Redis 7

Matrix Strategy:
  - backend tests
  - frontend tests
  - mobile tests
```

**البيانات المطلوبة:**
- Database migrations
- Test data seeding
- Environment variables

### المرحلة 4: 🏗️ البناء
```yaml
Matrix Apps:
  - backend
  - frontend

Build Artifacts:
  - dist/ directories
  - build/ directories
```

**النتائج:**
- Build artifacts يتم حفظها لمدة 30 يوم
- يتم استخدامها في مرحلة Docker build

### المرحلة 5: 🐳 Docker Images
```yaml
Registry: ghcr.io
Images:
  - backend:latest
  - frontend:latest

Tags:
  - branch name
  - commit SHA
  - 'latest' for main branch
```

**الإعدادات:**
- Multi-stage builds للحصول على أصغر size
- Security scanning للـ images
- Caching لتسريع البناء

### المرحلة 6: 🚀 النشر

#### Staging Deployment
```yaml
Trigger: develop branch
Environment: staging
Checks:
  - Health endpoints
  - Service availability
```

#### Production Deployment
```yaml
Trigger: main branch OR manual
Environment: production
Requirements:
  - Manual approval (في GitHub Environments)
  - Health checks
  - Rollback capability
```

### المرحلة 7: 📊 المراقبة
```yaml
Post-deployment:
  - Health checks
  - Performance monitoring
  - Error rate monitoring
  - Slack notifications
```

---

## 🚀 النشر

### النشر إلى Staging
```bash
# تلقائياً عند push إلى develop
git checkout develop
git push origin develop
```

### النشر إلى Production
```bash
# الطريقة 1: Push إلى main
git checkout main
git merge develop
git push origin main

# الطريقة 2: Manual workflow dispatch
# اذهب إلى GitHub Actions → CI/CD Pipeline → Run workflow
# اختر environment: production
```

### النشر باستخدام Scripts
```bash
# استخدام deployment script
./scripts/deploy.sh production --tag v1.2.3

# مع خيارات إضافية
./scripts/deploy.sh staging --force --no-backup
```

---

## 📊 المراقبة

### Health Checks
```bash
# صحة التطبيق
curl http://localhost:8000/api/health
curl http://localhost:3000/health

# مراقبة الخدمات
./scripts/monitoring.sh health
```

### الـ Metrics
```bash
# عرض metrics
./scripts/monitoring.sh metrics

# عرض logs
./scripts/monitoring.sh logs --service backend --follow

# عرض حالة الخدمات
./scripts/monitoring.sh status
```

### Grafana Dashboards
```
URL: http://localhost:3001
Username: admin
Password: (من .env file)

Dashboards:
- Application Performance
- Infrastructure Metrics
- Error Rates
- Response Times
```

---

## 🔧 إدارة Docker

### بناء Images محلياً
```bash
# Backend
docker build -f backend/Dockerfile -t todo-backend:local backend/

# Frontend
docker build -f frontend/Dockerfile -t todo-frontend:local frontend/
```

### تشغيل Production Stack
```bash
# بدء الخدمات
docker-compose -f docker-compose.prod.yml up -d

# مراقبة الـ logs
docker-compose -f docker-compose.prod.yml logs -f

# إيقاف الخدمات
docker-compose -f docker-compose.prod.yml down
```

---

## 📋 متطلبات البيئة

### للتطوير المحلي
```bash
Node.js >= 18.0.0
npm >= 9.0.0
Docker >= 24.0.0
Docker Compose >= 2.0.0
```

### للـ Production
```bash
# Server Requirements
RAM: >= 4GB
CPU: >= 2 cores
Storage: >= 20GB SSD
Network: Stable internet connection

# Software
Docker >= 24.0.0
Docker Compose >= 2.0.0
Nginx (إذا لم يكن containerized)
```

---

## 🚨 استكشاف الأخطاء

### مشاكل شائعة

#### 1. فشل في Build Stage
```bash
# السبب الأكثر شيوعاً: TypeScript errors
الحل:
1. تشغيل type checking محلياً
2. إصلاح الأخطاء
3. Commit التغييرات

# فحص محلي
npm run type-check
```

#### 2. فشل في Tests
```bash
# السبب: Database connection
الحل:
1. تأكد من إعدادات DATABASE_URL
2. تأكد من تشغيل PostgreSQL service
3. فحص migrations

# Debug محلياً
npm run test -- --verbose
```

#### 3. فشل في Security Scan
```bash
# السبب: Vulnerabilities في dependencies
الحل:
1. تشغيل npm audit
2. إصلاح الـ vulnerabilities
3. Update dependencies

# محلياً
npm audit --fix
```

#### 4. فشل في Deployment
```bash
# السبب الأكثر شيوعاً: Missing environment variables
الحل:
1. تحقق من .env.production
2. تأكد من وجود كل المتغيرات المطلوبة
3. تحقق من Docker registry permissions

# Debug
./scripts/deploy.sh production --debug
```

### Debugging Workflows

#### عرض تفاصيل Workflow
```bash
# في GitHub Actions tab
1. اختر الـ workflow المطلوب
2. اضغط على المرحلة المفشلة
3. اقرأ الـ logs بالتفصيل
```

#### تشغيل Workflow محلياً
```bash
# باستخدام act (GitHub Actions local runner)
npm install -g @github/act

# تشغيل workflow محلياً
act push
```

---

## 📞 الدعم

### لحل المشاكل
1. تحقق من [GitHub Actions Logs](../../actions)
2. راجع [Issues](../../issues) الموجودة
3. ابحث في [Documentation](../README.md)

### للطوارئ
- **Rollback سريع:** استخدم `./scripts/monitoring.sh restart`
- **Health Check:** استخدم `./scripts/monitoring.sh health`
- **Database Backup:** استخدم `./scripts/monitoring.sh backup`

---

**آخر تحديث:** 24 مارس 2026
**الإصدار:** 1.0.0