# 🛡️ أولويات الأمان الفورية
## Mobile To-Do App Security Action Plan

**⏰ خطة الإصلاح الفوري - 72 ساعة**
**👨‍💻 مراجعة نورا - خبيرة أمان التطبيقات**

---

## 🚨 حالة طوارئ - إصلاح فوري (24 ساعة)

### 1. ❌ Two-Factor Authentication معطل كلياً
**ملف:** `backend/src/services/auth.service.ts:372`
```typescript
// الكود الحالي الخطير:
private async verifyTwoFactorCode(userId: string, code: string): Promise<boolean> {
  return false; // ❌ يرجع false دائماً!
}
```

**الإصلاح الفوري:**
```typescript
// خيار 1: تعطيل 2FA مؤقتاً
private async verifyTwoFactorCode(userId: string, code: string): Promise<boolean> {
  return true; // ✅ مؤقت حتى التنفيذ
}

// خيار 2: تنفيذ أساسي
private async verifyTwoFactorCode(userId: string, code: string): Promise<boolean> {
  const secret = await this.getUserTwoFactorSecret(userId);
  return speakeasy.totp.verify({
    secret,
    encoding: 'base32',
    token: code,
    window: 2
  });
}
```

### 2. ❌ XSS Protection ضعيفة جداً
**ملف:** `backend/src/middleware/validation.middleware.ts:134`

**الكود الحالي الخطير:**
```typescript
.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
.replace(/javascript:/gi, '')
.replace(/on\w+\s*=/gi, '')
```

**الإصلاح الفوري:**
```bash
npm install sanitize-html
```
```typescript
import sanitizeHtml from 'sanitize-html';

const sanitizeInput = (input: string): string => {
  return sanitizeHtml(input, {
    allowedTags: [],
    allowedAttributes: {},
    disallowedTagsMode: 'escape'
  });
};
```

### 3. ❌ SQL Injection خطر مباشر
**ملف:** `backend/src/services/database.service.ts:80`

**منع استخدام executeRawUnsafe:**
```typescript
// ❌ حذف هذه الدالة فوراً
async executeRaw(query: string, ...values: any[]): Promise<any> {
  throw new Error('Raw queries disabled for security');
}
```

---

## ⚠️ عالي الأولوية (48 ساعة)

### 4. Token Storage غير آمن

#### Frontend - نقل من localStorage
```typescript
// قبل (خطير):
localStorage.setItem('auth_token', token);

// بعد (آمن):
// استخدام httpOnly cookies
document.cookie = `auth_token=${token}; HttpOnly; Secure; SameSite=Strict`;
```

#### Mobile - نقل من AsyncStorage
```typescript
// قبل (خطير):
AsyncStorage.setItem('auth_token', token);

// بعد (آمن):
import * as Keychain from 'react-native-keychain';

await Keychain.setInternetCredentials(
  'auth_token',
  'user',
  token
);
```

#### Backend - تشفير session tokens
```typescript
// في قاعدة البيانات:
const hashedToken = await bcrypt.hash(sessionToken, 12);
await prisma.userSession.create({
  data: {
    token: hashedToken, // بدلاً من plaintext
    // ... rest of data
  }
});
```

### 5. CSRF Protection مفقودة
```bash
npm install csurf
```
```typescript
import csrf from 'csurf';

app.use(csrf({
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  }
}));
```

### 6. File Upload بدون validation
```typescript
// إضافة validation فوري:
const validateFileUpload = (file: Express.Multer.File) => {
  // Size check (10MB max)
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('File too large');
  }

  // Type check
  const allowedTypes = ['image/jpeg', 'image/png', 'text/plain'];
  if (!allowedTypes.includes(file.mimetype)) {
    throw new Error('Invalid file type');
  }

  // File content validation
  // إضافة virus scanning للملفات
};
```

---

## 🟡 متوسط الأولوية (72 ساعة)

### 7. SSL Pinning للمحمول
```typescript
// React Native Network Security
const httpsAgent = new https.Agent({
  ca: fs.readFileSync('path/to/ca-certificate.crt'),
  checkServerIdentity: (host, cert) => {
    const expectedFingerprint = 'your-certificate-fingerprint';
    const actualFingerprint = cert.fingerprint;
    if (actualFingerprint !== expectedFingerprint) {
      throw new Error('Certificate pinning failed');
    }
  }
});
```

### 8. Rate Limiting تحسينات
```typescript
// نقل من Memory إلى Redis
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import Redis from 'ioredis';

const redisClient = new Redis(process.env.REDIS_URL);

const limiter = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rate_limit:'
  }),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // requests per window
  message: 'Too many requests',
  standardHeaders: true,
  legacyHeaders: false
});
```

### 9. Session Management محسّن
```typescript
// Auto cleanup expired sessions
cron.schedule('0 2 * * *', async () => {
  await prisma.userSession.deleteMany({
    where: {
      expiresAt: {
        lt: new Date()
      }
    }
  });
});

// Session timeout على Client
const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes
let sessionTimer: NodeJS.Timeout;

const resetSessionTimer = () => {
  clearTimeout(sessionTimer);
  sessionTimer = setTimeout(() => {
    logout();
    window.location.href = '/login?reason=timeout';
  }, SESSION_TIMEOUT);
};
```

---

## 📋 خطة التنفيذ

### يوم 1 (الأولوية القصوى)
- [ ] إصلاح 2FA أو تعطيله مؤقتاً
- [ ] استبدال XSS regex بـ sanitize-html
- [ ] منع استخدام executeRawUnsafe
- [ ] فحص شامل للـ production tokens

### يوم 2 (الأولوية العالية)
- [ ] نقل token storage للطرق الآمنة
- [ ] تطبيق CSRF protection
- [ ] إضافة file upload validation
- [ ] تشفير session tokens في قاعدة البيانات

### يوم 3 (تحسينات أمان)
- [ ] SSL pinning للمحمول
- [ ] تحسين rate limiting
- [ ] session management محسن
- [ ] إضافة security headers

---

## 🔍 فحص الأمان المطلوب

### فحص يومي
```bash
# NPM audit
npm audit --audit-level=high

# Container scanning
docker run --rm -v $(pwd):/app aquasec/trivy fs /app

# Code scanning
git push # GitHub CodeQL سيعمل تلقائياً
```

### فحص أسبوعي
```bash
# Dependency updates
npm update
npm audit fix

# OWASP ZAP scan
zap-baseline.py -t http://localhost:3000

# SSL/TLS check
sslscan your-domain.com
```

---

## 📊 مقاييس الأمان

### المؤشرات الحرجة
- [ ] Zero critical vulnerabilities
- [ ] All tokens stored securely
- [ ] CSRF protection active
- [ ] Input validation 100%
- [ ] File uploads secured

### أدوات المراقبة
```typescript
// Security event logging
const logSecurityEvent = (event: string, details: any) => {
  logger.warn('SECURITY_EVENT', {
    event,
    details,
    timestamp: new Date(),
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  // إرسال تنبيه فوري للفريق
  if (event === 'SUSPICIOUS_ACTIVITY') {
    sendAlert('security', `Security event: ${event}`, details);
  }
};
```

---

## 🚨 إجراءات الطوارئ

### في حالة اختراق محتمل
1. **فوراً:** تعطيل التطبيق
2. **خلال 5 دقائق:** مسح جميع sessions النشطة
3. **خلال 10 دقائق:** تغيير جميع JWT secrets
4. **خلال 15 دقيقة:** فحص logs للنشاط المشبوه
5. **خلال 30 دقيقة:** إرسال تنبيه للمستخدمين

### جهات الاتصال
- **Tech Lead:** أحمد - ahmed@company.com
- **Security Team:** security@company.com
- **Infrastructure:** devops@company.com

---

**⚠️ ملاحظة مهمة:** لا تنتظر! هذه مشاكل أمان حرجة تحتاج إصلاح فوري.

*📅 تاريخ الإنشاء: 24 مارس 2026*
*👨‍💻 نورا - خبيرة أمان التطبيقات*