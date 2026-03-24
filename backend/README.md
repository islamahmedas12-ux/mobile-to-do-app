# Todo App Backend - نظام المصادقة الآمن

## 🔐 نظام المصادقة المُطور

تم تطوير نظام مصادقة آمن وشامل يدعم:

### ✨ الميزات الأساسية

- **JWT Authentication**: نظام مصادقة آمن باستخدام Access و Refresh Tokens
- **OAuth2 Integration**: دعم تسجيل الدخول عبر Google و GitHub
- **Password Security**: تشفير قوي للكلمات السرية مع bcrypt
- **Session Management**: إدارة الجلسات مع إمكانية تسجيل الخروج من جميع الأجهزة
- **Input Validation**: تحقق شامل من المدخلات باستخدام Zod
- **Rate Limiting**: حماية من هجمات القوة الغاشمة
- **Security Headers**: حماية شاملة باستخدام Helmet
- **Error Handling**: معالجة أخطاء متقدمة مع تسجيل مفصل

### 🛡️ الأمان

- تشفير كلمات المرور باستخدام bcrypt مع 12 rounds
- JWT tokens آمنة مع انتهاء صلاحية قصير
- HTTP-only cookies للحماية من XSS
- CSRF protection مع SameSite cookies
- تنظيف المدخلات من البرمجة الخبيثة
- Rate limiting لحماية من الهجمات

### 📁 هيكل المشروع

```
backend/src/
├── config/           # إعدادات التطبيق
├── controllers/      # معالجات الطلبات
├── middleware/       # وسائل الوسط
├── routes/          # مسارات API
├── services/        # الخدمات الأساسية
├── utils/           # أدوات مساعدة
├── validators/      # التحقق من المدخلات
└── index.ts         # نقطة الدخول
```

### 🚀 API Endpoints

#### المصادقة الأساسية
- `POST /api/v1/auth/register` - تسجيل مستخدم جديد
- `POST /api/v1/auth/login` - تسجيل الدخول
- `POST /api/v1/auth/refresh` - تجديد الرمز المميز
- `POST /api/v1/auth/logout` - تسجيل الخروج
- `POST /api/v1/auth/logout-all` - تسجيل الخروج من جميع الأجهزة

#### إدارة الحساب
- `GET /api/v1/auth/profile` - معلومات المستخدم
- `POST /api/v1/auth/change-password` - تغيير كلمة المرور
- `GET /api/v1/auth/sessions` - عرض الجلسات النشطة
- `POST /api/v1/auth/verify-email` - تأكيد البريد الإلكتروني

#### OAuth2
- `GET /api/v1/auth/google` - بدء مصادقة Google
- `GET /api/v1/auth/google/callback` - استقبال رد Google
- `GET /api/v1/auth/github` - بدء مصادقة GitHub
- `GET /api/v1/auth/github/callback` - استقبال رد GitHub

#### الصحة والمراقبة
- `GET /api/v1/health` - فحص صحة النظام
- `GET /api/v1/health/ready` - فحص الجاهزية
- `GET /api/v1/health/live` - فحص الحيوية

### ⚙️ إعداد البيئة

```bash
# نسخ ملف البيئة
cp .env.example .env

# تحديث متغيرات البيئة المطلوبة
DATABASE_URL="postgresql://user:password@localhost:5432/todoapp"
JWT_SECRET="your-super-secret-jwt-key-minimum-32-chars"
JWT_REFRESH_SECRET="your-refresh-secret-minimum-32-chars"
```

### 🗄️ إعداد قاعدة البيانات

```bash
# إنشاء وتهيئة قاعدة البيانات
npm run db:setup

# أو خطوة بخطوة
npm run db:generate  # إنتاج Prisma Client
npm run db:migrate:dev  # تطبيق الهجرات
npm run db:seed      # إدخال البيانات التجريبية
```

### 🚀 تشغيل الخادم

```bash
# التطوير
npm run dev

# الإنتاج
npm run build
npm start

# مع التصحيح
npm run dev:debug
```

### 🧪 الاختبار

```bash
# تشغيل الاختبارات
npm test

# مراقبة الاختبارات
npm run test:watch

# تقرير التغطية
npm run test:coverage

# اختبارات التكامل
npm run test:integration
```

### 📊 المراقبة والتسجيل

- **Winston Logger**: تسجيل متقدم مع مستويات مختلفة
- **Prometheus Metrics**: مقاييس الأداء
- **Health Checks**: فحوصات صحة متعددة
- **Request Logging**: تسجيل جميع الطلبات

### 🔧 التطوير

```bash
# فحص الكود
npm run lint
npm run lint:fix

# تنسيق الكود
npm run format
npm run format:check

# تنظيف الملفات المُجمعة
npm run clean
```

### 🔒 أفضل الممارسات الأمنية

1. **كلمات المرور**:
   - حد أدنى 8 أحرف
   - أحرف كبيرة وصغيرة
   - أرقام ورموز خاصة

2. **JWT Tokens**:
   - Access token: 15 دقيقة
   - Refresh token: 7 أيام
   - HTTP-only cookies

3. **Rate Limiting**:
   - 100 طلب كل 15 دقيقة
   - حماية من الهجمات الآلية

4. **التحقق من المدخلات**:
   - Zod schemas للتحقق
   - تنظيف من XSS
   - حماية من SQL injection

### 📝 متطلبات النظام

- Node.js >= 18.0.0
- PostgreSQL >= 13
- Redis >= 6 (اختياري للجلسات)

### 🤝 المساهمة

1. Fork المشروع
2. إنشاء branch جديد (`git checkout -b feature/amazing-feature`)
3. Commit التغييرات (`git commit -m 'Add amazing feature'`)
4. Push للbranch (`git push origin feature/amazing-feature`)
5. إنشاء Pull Request

### 📞 الدعم

للحصول على الدعم أو الإبلاغ عن مشاكل، يرجى فتح issue في GitHub repository.

---

تم تطوير هذا النظام بواسطة **سارة - مطورة Backend أولى** 🚀