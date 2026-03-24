# 🌐 Todo App Frontend

## 📋 المقدمة

تطبيق الويب الخاص بإدارة المهام مبني بـ React + TypeScript + Vite مع Zustand للحالة وTailwindCSS للتصميم.

## 🚀 الميزات الرئيسية

### 🔧 التقنيات المستخدمة
- **React 18.2** - مكتبة واجهة المستخدم
- **TypeScript 5.3** - للأمان النوعي
- **Vite 5.0** - أداة البناء السريعة
- **Zustand 4.4** - إدارة الحالة البسيطة
- **TailwindCSS 3.3** - إطار عمل CSS المرن
- **React Router DOM 6.20** - التوجيه
- **React Query 5.14** - إدارة البيانات والAPI
- **React Hook Form 7.48** - إدارة النماذج
- **Zod 3.22** - التحقق من صحة البيانات

### ✨ المكونات والمكتبات
- **Headless UI** - مكونات واجهة المستخدم
- **Heroicons** - الأيقونات
- **Framer Motion** - الحركات والانتقالات
- **React Hot Toast** - التنبيهات
- **Date-fns** - معالجة التواريخ
- **Axios** - HTTP client

### 🎨 التصميم
- **Dark Theme** - النمط الافتراضي
- **RTL Support** - دعم العربية
- **Responsive Design** - تصميم متجاوب
- **Glass Effect** - تأثيرات زجاجية حديثة
- **Zinc/Indigo Colors** - نظام ألوان متناسق

## 📁 هيكل المشروع

```
src/
├── components/          # المكونات القابلة لإعادة الاستخدام
│   ├── ui/             # مكونات واجهة المستخدم الأساسية
│   └── layout/         # مكونات التخطيط
├── pages/              # صفحات التطبيق
├── stores/             # Zustand stores
├── services/           # API services
├── types/              # TypeScript types
├── utils/              # وظائف مساعدة
├── hooks/              # Custom React hooks
└── assets/             # الملفات الثابتة
```

## 🛠️ إعداد التطوير

### المتطلبات
- Node.js 18.x أو أحدث
- npm 9.x أو أحدث

### التثبيت
```bash
# تثبيت المكتبات
npm install

# نسخ ملف البيئة
cp .env.example .env.local
```

### تشغيل المشروع
```bash
# تشغيل خادم التطوير
npm run dev

# بناء المشروع للإنتاج
npm run build

# معاينة الإنتاج
npm run preview

# تشغيل الاختبارات
npm run test

# تشغيل الاختبارات مع واجهة المستخدم
npm run test:ui

# فحص الكود
npm run lint

# إصلاح مشاكل الكود
npm run lint:fix

# تنسيق الكود
npm run format
```

## 🔧 الإعداد

### متغيرات البيئة
```bash
# API Configuration
VITE_API_URL=http://localhost:5000/api

# Feature Flags
VITE_ENABLE_PWA=true
VITE_ENABLE_ANALYTICS=false
```

### Zustand Stores

#### Auth Store
```typescript
const { user, isAuthenticated, login, logout } = useAuthStore();
```

#### Todo Store
```typescript
const { todos, filters, viewMode, setFilters } = useTodoStore();
```

#### UI Store
```typescript
const { theme, sidebarOpen, notifications, toggleSidebar } = useUIStore();
```

## 📱 المكونات الرئيسية

### Layout Components
- **Layout** - التخطيط الرئيسي
- **Header** - رأس الصفحة مع البحث والتنبيهات
- **Sidebar** - الشريط الجانبي للتنقل

### UI Components
- **Button** - أزرار متعددة الأنماط
- **Input** - حقول الإدخال مع التحقق
- **Modal** - النوافذ المنبثقة
- **Card** - البطاقات

### Pages
- **LoginPage** - صفحة تسجيل الدخول
- **DashboardPage** - لوحة التحكم الرئيسية
- **TodosPage** - إدارة المهام

## 🎨 نظام التصميم

### الألوان
```css
/* Primary Colors */
--primary-600: #4f46e5;
--primary-700: #4338ca;

/* Secondary Colors */
--secondary-800: #27272a;
--secondary-900: #18181b;

/* Status Colors */
--success-500: #22c55e;
--warning-500: #f59e0b;
--error-500: #ef4444;
```

### الخطوط
- **Font Family**: Inter (Google Fonts)
- **Font Sizes**: 12px - 24px
- **Font Weights**: 300, 400, 500, 600, 700

## 🔄 حالة التطبيق

### Auth State
```typescript
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
```

### Todo State
```typescript
interface TodoState {
  todos: Todo[];
  selectedTodo: Todo | null;
  filters: FilterOptions;
  viewMode: ViewMode;
  isLoading: boolean;
}
```

## 🌐 API Integration

### Base Configuration
```typescript
// API base URL
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Auto-retry on failure
// Token refresh on 401
// Request/Response interceptors
```

### Services
```typescript
// Auth Service
authService.login(credentials)
authService.getProfile()
authService.logout()

// Todo Service
todoService.getTodos(filters)
todoService.createTodo(data)
todoService.updateTodo(id, data)
```

## 🧪 الاختبارات

### أنواع الاختبارات
- **Unit Tests** - اختبار المكونات والوظائف
- **Integration Tests** - اختبار التكامل
- **E2E Tests** - اختبارات شاملة

### أدوات الاختبار
- **Vitest** - إطار الاختبار
- **Testing Library** - اختبار React
- **Playwright** - اختبارات E2E

## 📦 البناء والنشر

### بناء الإنتاج
```bash
npm run build
```

### تحسينات الأداء
- **Code Splitting** - تقسيم الكود
- **Tree Shaking** - إزالة الكود غير المستخدم
- **Bundle Analysis** - تحليل حجم الحزم
- **PWA Support** - دعم تطبيقات الويب التقدمية

## 🔒 الأمان

### مميزات الأمان
- **HTTPS Only** - اتصال آمن فقط
- **Token-based Auth** - المصادقة بالرموز
- **XSS Protection** - حماية من XSS
- **CSRF Protection** - حماية من CSRF

## 📈 الأداء

### تحسينات الأداء
- **Lazy Loading** - التحميل الكسول
- **Image Optimization** - تحسين الصور
- **Caching Strategy** - استراتيجية التخزين المؤقت
- **Bundle Size** - تحسين حجم الحزم

## 🤝 المساهمة

### إرشادات المساهمة
1. Fork المشروع
2. إنشاء branch جديد (`git checkout -b feature/amazing-feature`)
3. Commit التغييرات (`git commit -m 'Add amazing feature'`)
4. Push إلى Branch (`git push origin feature/amazing-feature`)
5. فتح Pull Request

### معايير الكود
- استخدام TypeScript
- اتباع ESLint rules
- كتابة الاختبارات
- توثيق التغييرات

## 📞 الدعم

للمساعدة أو الاستفسارات:
- فتح issue في GitHub
- مراجعة الوثائق
- التواصل مع الفريق

---

**تم تطويره بـ ❤️ بواسطة فريق Todo App**