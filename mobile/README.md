# Todo App Mobile - تطبيق إدارة المهام المحمول

تطبيق محمول متقدم لإدارة المهام مبني بـ React Native و Expo مع TypeScript.

## 📱 الميزات

- ✅ إدارة المهام مع أولويات ومواعيد استحقاق
- 📂 تصنيف المهام حسب الفئات
- 🔔 تنبيهات ذكية للمهام
- 🌙 واجهة مظلمة عصرية
- 🔐 نظام مصادقة آمن
- 📱 تصميم متجاوب لجميع الأجهزة
- 🔄 مزامنة فورية عبر الأجهزة

## 🛠️ التقنيات المستخدمة

### Core
- **React Native** 0.73.x
- **Expo SDK** 50.x
- **TypeScript** 5.x

### UI & Navigation
- **React Native Paper** - مكونات Material Design
- **React Navigation 6** - نظام التنقل
- **React Native Vector Icons** - الأيقونات

### State Management
- **Zustand** - إدارة الحالة البسيطة والفعالة
- **React Hook Form** - إدارة النماذج
- **Zod** - التحقق من صحة البيانات

### API & Services
- **Axios** - استدعاءات API
- **AsyncStorage** - التخزين المحلي
- **Socket.io Client** - التحديثات الفورية

## 🚀 البدء السريع

### المتطلبات
- Node.js 18.x أو أحدث
- npm أو yarn
- Expo CLI
- محاكي Android/iOS أو جهاز فعلي

### التثبيت

1. **استنساخ المشروع**
```bash
cd mobile
```

2. **تثبيت Dependencies**
```bash
npm install
# أو
yarn install
```

3. **تشغيل التطبيق**
```bash
# للتطوير
npm start
# أو
yarn start

# Android
npm run android
# أو
yarn android

# iOS (macOS only)
npm run ios
# أو
yarn ios

# Web
npm run web
# أو
yarn web
```

## 📁 بنية المشروع

```
src/
├── components/          # مكونات قابلة للإعادة
│   ├── TaskItem.tsx
│   ├── EmptyState.tsx
│   ├── LoadingSpinner.tsx
│   └── FilterModal.tsx
├── screens/            # شاشات التطبيق
│   ├── auth/          # شاشات المصادقة
│   ├── tasks/         # شاشات المهام
│   ├── categories/    # شاشات التصنيفات
│   └── profile/       # شاشة الملف الشخصي
├── navigation/        # إعداد التنقل
│   ├── AppNavigator.tsx
│   ├── AuthNavigator.tsx
│   └── MainNavigator.tsx
├── store/            # إدارة الحالة (Zustand)
│   ├── useAuthStore.ts
│   ├── useTaskStore.ts
│   └── useAppStore.ts
├── services/         # خدمات API
│   ├── apiClient.ts
│   ├── authService.ts
│   └── taskService.ts
├── styles/          # التنسيقات والثيمات
│   ├── theme.ts
│   └── global.ts
├── types/           # أنواع TypeScript
│   └── index.ts
└── utils/           # دوال مساعدة
```

## 🎨 نظام الألوان

التطبيق يستخدم نظام ألوان مظلم مع لوحة Zinc و Indigo:

```typescript
// الألوان الأساسية
colors: {
  zinc: {
    900: '#18181b',    // خلفية رئيسية
    800: '#27272a',    // خلفية ثانوية
    700: '#3f3f46',    // خلفية مرتفعة
    // ...
  },
  indigo: {
    500: '#6366f1',    // اللون الأساسي
    400: '#818cf8',    // تدرج فاتح
    // ...
  }
}
```

## 🔧 النصوص والأدوات

### التطوير
```bash
# فحص الكود
npm run lint
npm run lint:fix

# تنسيق الكود
npm run format
npm run format:check

# فحص أنواع TypeScript
npm run type-check
```

### البناء
```bash
# بناء للإنتاج
npm run build

# بناء Android
npm run build:android

# بناء iOS
npm run build:ios
```

### الاختبار
```bash
# تشغيل الاختبارات
npm test

# اختبارات مع مراقبة
npm run test:watch

# تقرير التغطية
npm run test:coverage
```

## 📝 إعداد API

1. **تحديث عنوان API**
```typescript
// src/services/apiClient.ts
const BASE_URL = __DEV__
  ? 'http://localhost:3000/api'  // للتطوير
  : 'https://your-api.com/api';   // للإنتاج
```

2. **متغيرات البيئة** (إنشاء `.env`)
```bash
API_BASE_URL=http://localhost:3000/api
API_TIMEOUT=10000
```

## 🔐 المصادقة

التطبيق يستخدم JWT tokens للمصادقة:
- تخزين آمن للتوكن في AsyncStorage
- تحديث تلقائي للتوكن
- إعادة توجيه تلقائية عند انتهاء الجلسة

## 📱 الميزات المتقدمة

### Push Notifications
```bash
# إعداد التنبيهات
expo install expo-notifications
```

### Offline Support
- تخزين محلي للمهام
- مزامنة عند العودة للاتصال
- مؤشرات حالة الاتصال

### Deep Linking
```typescript
// app.json
{
  "expo": {
    "scheme": "todoapp"
  }
}
```

## 🚀 النشر

### Expo Application Services (EAS)
```bash
# إعداد EAS
npm install -g @expo/emi-cli
eas login
eas build:configure

# بناء للتطوير
eas build --profile development

# بناء للإنتاج
eas build --profile production
```

### متاجر التطبيقات
```bash
# Google Play Store
eas submit --platform android

# Apple App Store
eas submit --platform ios
```

## 🔧 استكشاف الأخطاء

### مشاكل شائعة

1. **مشكلة في Metro bundler**
```bash
npx expo start --clear
```

2. **مشاكل في الـ dependencies**
```bash
rm -rf node_modules
npm install
npx expo install --fix
```

3. **مشاكل في Android**
```bash
cd android
./gradlew clean
cd ..
npx expo run:android
```

## 📚 الموارد

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Paper](https://callstack.github.io/react-native-paper/)
- [React Navigation](https://reactnavigation.org/)
- [Zustand](https://github.com/pmndrs/zustand)

## 👥 المطورين

- **Frontend Team** - تطوير الواجهات والمكونات
- **Mobile Team** - تطوير التطبيق المحمول

## 📄 الترخيص

هذا المشروع مرخص تحت رخصة MIT.

---

**ملاحظة**: تأكد من تحديث عنوان API وإعدادات البيئة قبل البناء للإنتاج.