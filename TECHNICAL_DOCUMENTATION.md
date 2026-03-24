# 📚 التوثيق الفني الشامل
## مشروع Mobile To-Do App

**📝 محدّث في:** 24 مارس 2026
**👨‍💻 مُراجع بواسطة:** نورا - خبيرة مراجعة الكود
**🔄 نسخة التوثيق:** v1.0

---

## 🏗️ معمارية النظام

### نظرة عامة على المعمارية
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Mobile App    │    │   Web Frontend  │    │   Admin Panel   │
│  (React Native) │    │     (React)     │    │    (Future)     │
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          └──────────────────────┼──────────────────────┘
                                 │
                    ┌─────────────▼───────────────┐
                    │     API Gateway (Nginx)     │
                    └─────────────┬───────────────┘
                                  │
                     ┌─────────────▼───────────────┐
                     │     Backend API Server      │
                     │    (Node.js + Express)      │
                     └─────────────┬───────────────┘
                                   │
            ┌──────────────────────┼──────────────────────┐
            │                      │                      │
   ┌────────▼─────────┐   ┌────────▼─────────┐   ┌────────▼─────────┐
   │   PostgreSQL     │   │      Redis       │   │   File Storage   │
   │   (Database)     │   │     (Cache)      │   │     (Future)     │
   └──────────────────┘   └──────────────────┘   └──────────────────┘
```

### تدفق البيانات (Data Flow)
```
1. Client Request → Nginx (Load Balancer/SSL Termination)
2. Nginx → Backend API (Authentication/Business Logic)
3. Backend → Redis (Session/Cache Check)
4. Backend → PostgreSQL (Data Persistence)
5. Backend → Client (JSON Response)
```

---

## 🔧 مكونات النظام

### 1. Backend API Server

#### تقنيات مستخدمة
```yaml
Runtime: Node.js v18+
Framework: Express.js v4.18
Language: TypeScript v5.0
Database ORM: Prisma v5.7
Authentication: JWT + Refresh Tokens
Caching: Redis v7
Validation: Zod v3.22
Password Hashing: bcrypt (12 rounds)
```

#### هيكل المجلدات
```
backend/src/
├── config/           # إعدادات النظام
│   ├── config.ts     # Environment variables validation
│   └── database.ts   # Database connection config
├── controllers/      # معالجات الطلبات
│   ├── auth.controller.ts
│   ├── user.controller.ts
│   └── todo.controller.ts
├── middleware/       # وسائل المعالجة
│   ├── auth.middleware.ts
│   ├── validation.middleware.ts
│   └── errorHandler.ts
├── services/         # منطق الأعمال
│   ├── auth.service.ts
│   ├── jwt.service.ts
│   ├── crypto.service.ts
│   └── oauth.service.ts
├── models/          # نماذج البيانات (Prisma)
├── routes/          # مسارات API
├── utils/           # أدوات مساعدة
└── validators/      # قواعد التحقق
```

#### API Endpoints المتاحة
```http
POST   /api/auth/register       # تسجيل المستخدمين
POST   /api/auth/login          # تسجيل الدخول
POST   /api/auth/refresh        # تجديد الـ Token
POST   /api/auth/logout         # تسجيل الخروج
POST   /api/auth/logout-all     # خروج من جميع الأجهزة
GET    /api/auth/profile        # معلومات المستخدم
GET    /api/auth/sessions       # الجلسات النشطة
POST   /api/auth/change-password # تغيير كلمة المرور
GET    /api/auth/google         # OAuth Google
GET    /api/auth/github         # OAuth GitHub
POST   /api/auth/verify-email   # تأكيد البريد الإلكتروني
GET    /api/users/me           # الملف الشخصي
PATCH  /api/users/me           # تحديث الملف الشخصي
```

#### قاعدة البيانات (PostgreSQL Schema)
```sql
-- الجداول الرئيسية
Users            # بيانات المستخدمين
UserSessions     # الجلسات النشطة
Tasks            # المهام
Categories       # التصنيفات
Projects         # المشاريع
Comments         # التعليقات
TaskShares       # مشاركة المهام
Activities       # سجل النشاطات
Attachments      # المرفقات
Notifications    # الإشعارات
UserSettings     # إعدادات المستخدمين
TaskReminders    # تذكيرات المهام
Tags             # العلامات
TaskTags         # ربط المهام بالعلامات
```

#### إعدادات الأمان
```typescript
// JWT Configuration
ACCESS_TOKEN_EXPIRY: '15m'
REFRESH_TOKEN_EXPIRY: '7d'
JWT_ALGORITHM: 'HS256'
JWT_ISSUER: 'todo-app'

// Password Security
BCRYPT_ROUNDS: 12
PASSWORD_MIN_LENGTH: 8
PASSWORD_REQUIREMENTS: [lowercase, uppercase, number, special]

// Rate Limiting
LOGIN_ATTEMPTS: 100 per 15 minutes
API_REQUESTS: 1000 per hour
FAILED_LOGIN_LOCKOUT: 15 minutes after 5 attempts

// Session Security
SESSION_TIMEOUT: 24 hours
MAX_SESSIONS_PER_USER: 5
REMEMBER_ME_EXPIRY: 30 days
```

### 2. Frontend Web Application

#### تقنيات مستخدمة
```yaml
Framework: React v18.2
Language: TypeScript v5.0
Build Tool: Vite v5.0
Styling: Tailwind CSS v3.4
State Management: Zustand v4.4
Data Fetching: TanStack Query v5.14
Routing: React Router v6.20
Form Handling: React Hook Form v7.48
Validation: Zod v3.22
HTTP Client: Axios v1.6
```

#### هيكل المجلدات
```
frontend/src/
├── components/       # مكونات قابلة لإعادة الاستخدام
│   ├── layout/      # تخطيط الصفحات
│   │   ├── Layout.tsx
│   │   ├── Header.tsx
│   │   └── Sidebar.tsx
│   └── ui/          # مكونات واجهة المستخدم
│       ├── Button.tsx
│       ├── Input.tsx
│       └── Modal.tsx
├── pages/           # صفحات التطبيق
│   ├── auth/        # صفحات المصادقة
│   │   ├── LoginPage.tsx
│   │   └── RegisterPage.tsx
│   ├── tasks/       # صفحات المهام
│   └── DashboardPage.tsx
├── stores/          # إدارة الحالة
│   ├── authStore.ts
│   ├── todoStore.ts
│   └── uiStore.ts
├── services/        # خدمات API
│   ├── api.ts
│   ├── authService.ts
│   └── todoService.ts
├── hooks/           # React Hooks مخصصة
├── utils/           # أدوات مساعدة
└── types/           # تعريفات TypeScript
```

#### State Management (Zustand)
```typescript
// Auth Store
interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (user: User) => void;
}

// Todo Store
interface TodoStore {
  todos: Todo[];
  selectedTodo: Todo | null;
  filters: FilterOptions;
  viewMode: ViewMode;
  isLoading: boolean;
  // Computed getters
  getFilteredTodos: () => Todo[];
  getTodoStats: () => TodoStats;
  // Actions
  addTodo: (todo: Todo) => void;
  updateTodo: (id: string, updates: Partial<Todo>) => void;
  deleteTodo: (id: string) => void;
}

// UI Store
interface UIStore {
  theme: ThemeSettings;
  sidebarOpen: boolean;
  notifications: Notification[];
  modals: ModalState;
  toggleTheme: () => void;
  showNotification: (notification: Notification) => void;
}
```

#### Performance Optimization
```typescript
// Code Splitting
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));

// Bundle Analysis
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        vendor: ['react', 'react-dom', 'react-router-dom'],
        ui: ['@headlessui/react', '@heroicons/react'],
        state: ['zustand', '@tanstack/react-query'],
        utils: ['axios', 'date-fns', 'clsx'],
      }
    }
  }
}
```

### 3. Mobile Application

#### تقنيات مستخدمة
```yaml
Framework: React Native v0.72
Platform: Expo v49
Language: TypeScript v5.0
Navigation: React Navigation v6
State Management: Zustand v4.4
Styling: React Native Paper v5.12
Storage: AsyncStorage
HTTP Client: Axios v1.6
Authentication: React Native Keychain v8.1
```

#### هيكل المجلدات
```
mobile/src/
├── components/      # مكونات قابلة لإعادة الاستخدام
│   ├── ErrorBoundary.tsx
│   ├── TaskItem.tsx
│   ├── FilterModal.tsx
│   └── LoadingSpinner.tsx
├── screens/         # شاشات التطبيق
│   ├── auth/        # شاشات المصادقة
│   ├── tasks/       # شاشات المهام
│   ├── categories/  # شاشات التصنيفات
│   └── profile/     # شاشات الملف الشخصي
├── navigation/      # نظام التنقل
│   ├── AppNavigator.tsx
│   ├── AuthNavigator.tsx
│   └── MainNavigator.tsx
├── store/           # إدارة الحالة
│   ├── useAuthStore.ts
│   ├── useTaskStore.ts
│   └── useAppStore.ts
├── services/        # خدمات API
│   ├── apiClient.ts
│   ├── authService.ts
│   └── taskService.ts
├── styles/          # أنماط التطبيق
└── types/           # تعريفات TypeScript
```

#### Navigation Structure
```typescript
// App Navigator (Root)
AppNavigator
├── OnboardingScreen
├── AuthNavigator
│   ├── LoginScreen
│   ├── RegisterScreen
│   └── ForgotPasswordScreen
└── MainNavigator (Bottom Tab)
    ├── TasksStack
    │   ├── TaskListScreen
    │   ├── TaskDetailScreen
    │   ├── AddTaskScreen
    │   └── EditTaskScreen
    ├── CategoriesScreen
    └── ProfileScreen
```

#### Security Configuration
```typescript
// React Native Keychain (غير مستخدم حالياً)
import * as Keychain from 'react-native-keychain';

// Secure Storage Implementation (مطلوب)
const secureStorage = {
  setItem: (key: string, value: string) =>
    Keychain.setInternetCredentials(key, 'user', value),
  getItem: (key: string) =>
    Keychain.getInternetCredentials(key),
  removeItem: (key: string) =>
    Keychain.resetInternetCredentials(key)
};
```

---

## 🚀 CI/CD Pipeline

### GitHub Actions Workflows

#### 1. CI/CD Pipeline (`ci-cd.yml`)
```yaml
Triggers:
  - Push to: main, develop, feature/**, hotfix/**
  - Pull Requests to: main, develop
  - Manual dispatch

Stages:
  1. Code Quality Check (ESLint, Prettier, TypeScript)
  2. Security Scanning (NPM Audit, Snyk, CodeQL)
  3. Testing (Unit, Integration, E2E)
  4. Build (Backend, Frontend)
  5. Docker Build & Push (GHCR)
  6. Deploy to Staging/Production
  7. Post-deployment Monitoring
  8. Cleanup
```

#### 2. Security Scanning (`security-scan.yml`)
```yaml
Frequency: Daily at 2 AM UTC + On demand

Scans:
  - Dependency vulnerabilities (NPM Audit)
  - Code security issues (Snyk)
  - Static code analysis (CodeQL)
  - Docker image security (Trivy)
  - Secrets scanning (TruffleHog)
  - License compliance check
  - OWASP ZAP security testing

Reports: SARIF format to GitHub Security tab
```

#### 3. Performance Testing (`performance-test.yml`)
```yaml
Tests:
  - Lighthouse CI (Web performance)
  - Load testing (Artillery.io)
  - Bundle size analysis
  - Database query performance

Thresholds:
  - Performance Score: >90
  - First Contentful Paint: <1.5s
  - Largest Contentful Paint: <2.5s
  - Cumulative Layout Shift: <0.1
```

### Docker Configuration

#### Multi-stage Dockerfile (Backend)
```dockerfile
# Stage 1: Dependencies
FROM node:18-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

# Stage 2: Build
FROM node:18-alpine AS builder
WORKDIR /app
COPY . .
RUN npm ci && npm run build

# Stage 3: Production
FROM node:18-alpine AS production
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
USER node
CMD ["npm", "start"]
```

#### Docker Compose Production
```yaml
services:
  - PostgreSQL 15 (با health checks)
  - Redis 7 (با password protection)
  - Backend API (با resource limits)
  - Frontend (Nginx serving)
  - Nginx (Load balancer + SSL)
  - Prometheus (Monitoring)
  - Grafana (Dashboards)
  - Loki (Log aggregation)
  - Promtail (Log collection)

Networks: Isolated bridge network (172.30.0.0/16)
Volumes: Persistent storage for all data
```

---

## 🔐 الأمان والحماية

### آليات المصادقة والتخويل

#### JWT Implementation
```typescript
// Token Structure
{
  "iss": "todo-app",           // Issuer
  "aud": "todo-app-users",     // Audience
  "sub": "user_id",            // Subject
  "iat": 1640995200,           // Issued at
  "exp": 1640999800,           // Expires at
  "type": "access",            // Token type
  "sessionId": "uuid",         // Session identifier
  "permissions": ["read", "write"]
}

// Refresh Token (longer expiry)
{
  "iss": "todo-app",
  "sub": "user_id",
  "type": "refresh",
  "sessionId": "uuid",
  "exp": 1641599800           // 7 days
}
```

#### Password Security
```typescript
// bcrypt Configuration
const saltRounds = 12; // 2^12 iterations
const hashedPassword = await bcrypt.hash(password, saltRounds);

// Password Requirements
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

// Additional validation
- No sequential characters (abc, 123)
- No repeated characters (aaa, 111)
- Not in common passwords list
- Not similar to username/email
```

#### Session Management
```typescript
// Session Storage (Database)
UserSession {
  id: string (CUID)
  userId: string
  token: string (hashed)     // ⚠️ Currently plaintext
  refreshToken: string (hashed) // ⚠️ Currently plaintext
  deviceInfo: string
  ipAddress: string
  userAgent: string
  lastUsedAt: DateTime
  expiresAt: DateTime
  isActive: boolean
}

// Session Cleanup
- Expired sessions: Auto-deleted daily
- Max sessions per user: 5
- Concurrent session limit: 3
```

### أمان API

#### Rate Limiting
```typescript
// Current Implementation (ضعيف)
const rateLimiter = new Map<string, RateLimit>();

// Improved Implementation (مطلوب)
const redisStore = new RedisStore({
  client: redisClient,
  prefix: 'rate_limit:',
  expiry: 900 // 15 minutes
});

// Rate Limits
- API calls: 1000/hour per IP
- Login attempts: 5/15min per IP
- Registration: 3/hour per IP
- Password reset: 2/hour per email
```

#### Input Validation
```typescript
// Zod Schemas
const registerSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(8).regex(passwordRegex),
  username: z.string().min(3).max(50).regex(/^[a-zA-Z0-9_-]+$/)
});

// Sanitization (⚠️ حالياً ضعيف)
const sanitizeHtml = (input: string) => {
  // يجب استبدال الـ regex بمكتبة مثل sanitize-html
  return DOMPurify.sanitize(input);
};
```

#### CORS Configuration
```typescript
const corsOptions = {
  origin: process.env.CORS_ORIGIN?.split(',') || 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200,
  maxAge: 86400 // 24 hours
};
```

### أمان قاعدة البيانات

#### Prisma Security
```typescript
// SQL Injection Protection (تلقائي)
const user = await prisma.user.findUnique({
  where: { email: userEmail } // آمن تلقائياً
});

// خطر: Raw Queries (⚠️ يجب تجنبها)
await prisma.$executeRawUnsafe(
  `DELETE FROM users WHERE id = ${userId}` // خطير!
);

// الطريقة الآمنة
await prisma.user.delete({
  where: { id: userId }
});
```

#### Database Encryption
```sql
-- At Rest Encryption (PostgreSQL)
postgresql.conf:
  ssl = on
  ssl_cert_file = 'server.crt'
  ssl_key_file = 'server.key'

-- In Transit Encryption
DATABASE_URL = "postgresql://user:pass@host:5432/db?sslmode=require"
```

---

## 📊 الأداء والتحسين

### Frontend Performance

#### Bundle Optimization
```typescript
// Vite Configuration
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        vendor: ['react', 'react-dom'],
        router: ['react-router-dom'],
        ui: ['@headlessui/react', '@heroicons/react'],
        state: ['zustand', '@tanstack/react-query'],
        utils: ['axios', 'date-fns', 'clsx']
      }
    }
  },
  chunkSizeWarningLimit: 1000
}

// Current Bundle Sizes
├── vendor.js (~150KB gzipped)
├── ui.js (~80KB gzipped)
├── main.js (~60KB gzipped)
└── router.js (~40KB gzipped)
```

#### React Optimization
```typescript
// Memoization (مطلوب إضافته)
const FilteredTodos = useMemo(() => {
  return todos.filter(todo =>
    todo.status === filter &&
    todo.title.includes(searchTerm)
  );
}, [todos, filter, searchTerm]);

// Component Memoization
const TaskItem = React.memo(({ task, onUpdate }) => {
  // Component implementation
});

// Code Splitting (مطلوب)
const TaskDetail = lazy(() => import('./TaskDetail'));
const UserProfile = lazy(() => import('./UserProfile'));
```

#### Caching Strategy
```typescript
// React Query Configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,    // 5 minutes
      cacheTime: 10 * 60 * 1000,   // 10 minutes
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (error.status >= 400 && error.status < 500) {
          return false;
        }
        return failureCount < 3;
      }
    }
  }
});
```

### Backend Performance

#### Database Optimization
```sql
-- Missing Indexes (مطلوب إضافتها)
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_activities_user_id ON activities(user_id);
CREATE INDEX idx_sessions_user_id ON user_sessions(user_id);

-- Query Optimization
EXPLAIN ANALYZE SELECT * FROM tasks
WHERE user_id = $1 AND status = $2
ORDER BY created_at DESC LIMIT 10;
```

#### Redis Caching
```typescript
// Cache Strategy
const cacheKeys = {
  user: (id: string) => `user:${id}`,
  userTasks: (userId: string) => `user:${userId}:tasks`,
  taskStats: (userId: string) => `user:${userId}:stats`
};

// Cache TTL
const CACHE_TTL = {
  user: 3600,        // 1 hour
  tasks: 600,        // 10 minutes
  stats: 300         // 5 minutes
};
```

#### Connection Pooling
```typescript
// Prisma Connection Pool
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")

  // Connection Pool Settings
  connection_limit = 10
  pool_timeout = 20
}

// Redis Connection Pool
const redisClient = new Redis({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
  password: process.env.REDIS_PASSWORD,
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: 3,
  lazyConnect: true
});
```

### Mobile Performance

#### React Native Optimization
```typescript
// FlatList Optimization
<FlatList
  data={tasks}
  keyExtractor={(item) => item.id}
  renderItem={renderTaskItem}
  initialNumToRender={10}
  maxToRenderPerBatch={5}
  windowSize={10}
  removeClippedSubviews={true}
  getItemLayout={(data, index) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * index,
    index
  })}
/>

// Image Optimization
<Image
  source={{ uri: imageUrl }}
  resizeMode="cover"
  style={styles.image}
  // Caching
  cache="force-cache"
/>
```

#### AsyncStorage Optimization
```typescript
// Batch Operations
const batchUpdate = async (updates: Record<string, string>) => {
  const pairs = Object.entries(updates);
  await AsyncStorage.multiSet(pairs);
};

// Size Monitoring
const storageSize = await AsyncStorage.getAllKeys()
  .then(keys => AsyncStorage.multiGet(keys))
  .then(data => data.reduce((size, [key, value]) =>
    size + key.length + (value?.length || 0), 0
  ));
```

---

## 🧪 الاختبارات

### استراتيجية الاختبار
```yaml
Testing Pyramid:
  Unit Tests (70%):     # Individual functions/components
    - Backend services
    - Frontend utilities
    - React components

  Integration Tests (20%):  # Component interactions
    - API endpoints
    - Database operations
    - Service integrations

  E2E Tests (10%):      # Full user workflows
    - Authentication flow
    - Task management
    - Cross-platform scenarios
```

### Backend Testing
```typescript
// Jest Configuration
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/src/test/setup.ts'],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  coverageThreshold: {
    global: {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90
    }
  }
};

// Test Database Setup
beforeAll(async () => {
  await prisma.$executeRaw`TRUNCATE TABLE users CASCADE`;
  await prisma.$executeRaw`TRUNCATE TABLE tasks CASCADE`;
});

// Example Unit Test
describe('AuthService', () => {
  it('should hash password correctly', async () => {
    const password = 'TestPassword123!';
    const hashedPassword = await authService.hashPassword(password);

    expect(hashedPassword).not.toBe(password);
    expect(await bcrypt.compare(password, hashedPassword)).toBe(true);
  });
});
```

### Frontend Testing
```typescript
// React Testing Library
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// Component Test
describe('LoginForm', () => {
  it('should submit login form with valid data', async () => {
    const mockLogin = jest.fn();

    render(<LoginForm onLogin={mockLogin} />);

    await userEvent.type(screen.getByLabelText(/email/i), 'test@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'password123');

    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123'
      });
    });
  });
});
```

### E2E Testing (Cypress)
```typescript
// Authentication Flow
describe('Authentication', () => {
  it('should complete registration and login flow', () => {
    cy.visit('/register');

    cy.get('[data-cy=email]').type('newuser@example.com');
    cy.get('[data-cy=password]').type('SecurePass123!');
    cy.get('[data-cy=confirm-password]').type('SecurePass123!');
    cy.get('[data-cy=register-button]').click();

    cy.url().should('include', '/dashboard');
    cy.get('[data-cy=welcome-message]').should('be.visible');
  });
});
```

---

## 🔍 المراقبة والتحليلات

### Application Monitoring

#### Prometheus Metrics
```yaml
# Custom Metrics
http_requests_total:
  type: counter
  labels: [method, route, status_code]

http_request_duration_seconds:
  type: histogram
  labels: [method, route]
  buckets: [0.1, 0.5, 1.0, 2.5, 5.0, 10.0]

database_query_duration_seconds:
  type: histogram
  labels: [operation, table]

active_users_total:
  type: gauge
  labels: [platform]

task_operations_total:
  type: counter
  labels: [operation, user_id]
```

#### Grafana Dashboards
```yaml
System Overview:
  - CPU/Memory/Disk usage
  - Network I/O
  - Container health

API Performance:
  - Request rate (RPS)
  - Response time percentiles (P50, P95, P99)
  - Error rate
  - Active connections

Database Metrics:
  - Query performance
  - Connection pool status
  - Cache hit/miss ratio
  - Slow query log

User Analytics:
  - Daily/Monthly active users
  - Session duration
  - Feature usage
  - Error frequency
```

#### Log Management (Loki)
```yaml
Log Levels:
  ERROR:   Application errors, exceptions
  WARN:    Performance issues, deprecated usage
  INFO:    User actions, API calls
  DEBUG:   Detailed application flow (dev only)

Log Structure:
  timestamp: ISO8601
  level: string
  service: string
  user_id: string (optional)
  session_id: string (optional)
  message: string
  metadata: object

# Example Log Entry
{
  "timestamp": "2026-03-24T10:30:00Z",
  "level": "INFO",
  "service": "auth-service",
  "user_id": "clr123abc",
  "session_id": "sess_456def",
  "message": "User logged in successfully",
  "metadata": {
    "ip_address": "192.168.1.100",
    "user_agent": "Mozilla/5.0...",
    "login_method": "email_password"
  }
}
```

### Error Tracking
```typescript
// Backend Error Monitoring
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
  integrations: [
    new Sentry.Integrations.Prisma({ client: prisma })
  ]
});

// Frontend Error Monitoring
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: process.env.REACT_APP_SENTRY_DSN,
  integrations: [
    new Sentry.BrowserTracing(),
    new Sentry.Replay()
  ],
  tracesSampleRate: 0.1,
  replaysSessionSampleRate: 0.1
});
```

---

## 📱 Mobile-Specific Documentation

### Platform Configuration

#### iOS Configuration (ios/TodoApp/Info.plist)
```xml
<key>NSAppTransportSecurity</key>
<dict>
  <key>NSAllowsArbitraryLoads</key>
  <false/>
  <key>NSExceptionDomains</key>
  <dict>
    <key>your-api-domain.com</key>
    <dict>
      <key>NSExceptionAllowsInsecureHTTPLoads</key>
      <false/>
      <key>NSExceptionMinimumTLSVersion</key>
      <string>TLSv1.2</string>
    </dict>
  </dict>
</dict>
```

#### Android Configuration (android/app/src/main/res/xml/network_security_config.xml)
```xml
<network-security-config>
  <domain-config cleartextTrafficPermitted="false">
    <domain includeSubdomains="true">your-api-domain.com</domain>
    <pin-set expiration="2027-01-01">
      <pin digest="SHA-256">CERTIFICATE_PIN_HERE</pin>
    </pin-set>
  </domain-config>
</network-security-config>
```

### Push Notifications
```typescript
// Expo Push Notifications
import * as Notifications from 'expo-notifications';

// Configuration
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// Registration
const registerForPushNotifications = async () => {
  const { status } = await Notifications.requestPermissionsAsync();

  if (status === 'granted') {
    const token = (await Notifications.getExpoPushTokenAsync()).data;
    await authService.updatePushToken(token);
  }
};
```

---

## 🚀 النشر والـ DevOps

### Environment Configuration

#### Development Environment
```bash
# Backend (.env.development)
NODE_ENV=development
DATABASE_URL=postgresql://postgres:password@localhost:5432/todo_dev
REDIS_URL=redis://localhost:6379
JWT_SECRET=dev_secret_min_32_characters_long
CORS_ORIGIN=http://localhost:3000,http://localhost:19006

# Frontend (.env.development)
VITE_API_URL=http://localhost:8000/api
VITE_WS_URL=ws://localhost:8000
VITE_SENTRY_DSN=your_sentry_dsn_here
```

#### Production Environment
```bash
# Backend (.env.production)
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@db:5432/todo_prod
REDIS_URL=redis://:password@redis:6379
JWT_SECRET=${STRONG_JWT_SECRET}
JWT_REFRESH_SECRET=${STRONG_REFRESH_SECRET}
CORS_ORIGIN=https://your-domain.com,https://app.your-domain.com

# Frontend (.env.production)
VITE_API_URL=https://api.your-domain.com
VITE_WS_URL=wss://api.your-domain.com
VITE_SENTRY_DSN=${SENTRY_DSN}
```

### Deployment Scripts
```bash
#!/bin/bash
# scripts/deploy.sh

set -e

ENVIRONMENT=${1:-staging}
TAG=${2:-latest}

echo "🚀 Deploying to $ENVIRONMENT environment..."

# Build and push Docker images
docker-compose -f docker-compose.prod.yml build
docker-compose -f docker-compose.prod.yml push

# Deploy to environment
if [ "$ENVIRONMENT" = "production" ]; then
    # Production deployment
    kubectl apply -f k8s/production/
    kubectl rollout status deployment/todo-app-backend
    kubectl rollout status deployment/todo-app-frontend
else
    # Staging deployment
    docker-compose -f docker-compose.staging.yml up -d
fi

# Health checks
echo "🔍 Running health checks..."
sleep 30
curl -f $API_URL/health || exit 1

echo "✅ Deployment completed successfully!"
```

### Health Checks
```typescript
// Backend Health Check Endpoint
app.get('/api/health', async (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: process.env.npm_package_version,
    services: {
      database: await checkDatabaseConnection(),
      redis: await checkRedisConnection(),
      external_apis: await checkExternalServices()
    }
  };

  const isHealthy = Object.values(health.services)
    .every(service => service.status === 'ok');

  res.status(isHealthy ? 200 : 503).json(health);
});
```

---

## 📋 الصيانة والتحديث

### Database Migrations
```typescript
// Prisma Migration Strategy
npx prisma migrate dev --name add_user_preferences
npx prisma migrate deploy  // Production

// Backup Strategy
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql

// Migration Rollback
npx prisma migrate resolve --rolled-back migration_name
```

### Security Updates
```bash
# Weekly Security Updates
npm audit --audit-level=high
npm update
npm audit fix

# Monthly Dependency Updates
npx npm-check-updates -u
npm install
npm test
```

### Performance Monitoring
```bash
# Database Performance
EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM tasks WHERE user_id = $1;

# API Performance
artillery run load-test.yml

# Bundle Size Monitoring
npm run build:analyze
```

---

## 📞 الدعم والمراجع

### الفريق المسؤول
- **Tech Lead:** أحمد
- **Backend Developer:** محمد
- **Frontend Developer:** فاطمة
- **Mobile Developer:** علي
- **DevOps Engineer:** سارة
- **QA Engineer:** نور

### مراجع مفيدة
- [Prisma Documentation](https://prisma.io/docs)
- [React Query Guide](https://tanstack.com/query)
- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [React Native Guide](https://reactnative.dev/)
- [Docker Best Practices](https://docs.docker.com/develop/best-practices/)

### نصائح الاستكشاف والإصلاح

#### مشاكل شائعة
```typescript
// 1. Database Connection Issues
Error: "Can't reach database server"
Solution: Check DATABASE_URL and network connectivity

// 2. JWT Token Errors
Error: "Invalid token"
Solution: Verify JWT_SECRET matches across services

// 3. CORS Errors
Error: "Access-Control-Allow-Origin"
Solution: Update CORS_ORIGIN environment variable

// 4. Mobile Build Issues
Error: "Metro bundler failed"
Solution: Clear cache with expo r -c
```

---

*📅 آخر تحديث: 24 مارس 2026*
*👨‍💻 بواسطة: نورا - مراجعة الكود*