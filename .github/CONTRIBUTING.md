# 🤝 دليل المساهمة في المشروع

مرحباً بك في مشروع **mobile-to-do-app**! نحن نقدر مساهمتك ونريد أن نجعل عملية المساهمة سهلة وشفافة قدر الإمكان.

---

## 📋 جدول المحتويات

- [قواعد السلوك](#-قواعد-السلوك)
- [كيفية المساهمة](#-كيفية-المساهمة)
- [إعداد بيئة التطوير](#-إعداد-بيئة-التطوير)
- [عملية التطوير](#-عملية-التطوير)
- [معايير الكود](#-معايير-الكود)
- [الاختبارات](#-الاختبارات)
- [إرسال Pull Request](#-إرسال-pull-request)
- [الإبلاغ عن الأخطاء](#-الإبلاغ-عن-الأخطاء)
- [طلب الميزات](#-طلب-الميزات)

---

## 📜 قواعد السلوك

### التزامنا
نحن ملتزمون بتوفير بيئة ترحيبية وشاملة للجميع، بغض النظر عن:
- العمر أو الجنس أو الهوية الجنسية
- العرق أو الجنسية أو الدين
- مستوى الخبرة أو التعليم

### السلوك المتوقع
- 🤝 استخدام لغة ترحيبية وشاملة
- 🎯 التركيز على ما هو أفضل للمجتمع
- 💭 إظهار التعاطف تجاه أعضاء المجتمع الآخرين
- 🙏 قبول النقد البناء بأناقة

### السلوك غير المقبول
- 🚫 استخدام لغة أو صور جنسية
- 🚫 التحرش أو التعليقات المسيئة
- 🚫 الهجمات الشخصية أو السياسية
- 🚫 نشر معلومات خاصة للآخرين بدون إذن

---

## 🚀 كيفية المساهمة

### أنواع المساهمات المرحب بها
- 🐛 إصلاح الأخطاء
- ✨ إضافة ميزات جديدة
- 📝 تحسين التوثيق
- 🧪 كتابة الاختبارات
- 🎨 تحسين واجهة المستخدم
- ⚡ تحسين الأداء
- 🔒 تحسينات أمنية

### الخطوات الأولى
1. 🍴 Fork المشروع
2. 📥 Clone المشروع إلى جهازك المحلي
3. 🔧 إعداد بيئة التطوير
4. 🌿 إنشاء branch جديد للتطوير
5. 💻 تطوير التغييرات
6. 🧪 تشغيل الاختبارات
7. 📤 إرسال Pull Request

---

## 🔧 إعداد بيئة التطوير

### المتطلبات الأساسية
- **Node.js**: 18.0.0 أو أحدث
- **npm**: 8.0.0 أو أحدث
- **PostgreSQL**: 13.0 أو أحدث
- **Redis**: 6.0 أو أحدث
- **Docker**: 20.0 أو أحدث (اختياري)
- **Git**: 2.30 أو أحدث

### خطوات الإعداد

#### 1. استنساخ المشروع
```bash
# استنساخ المشروع
git clone https://github.com/yourusername/mobile-to-do-app.git
cd mobile-to-do-app

# إضافة remote للمشروع الأصلي
git remote add upstream https://github.com/originalowner/mobile-to-do-app.git
```

#### 2. إعداد Backend
```bash
cd backend

# تثبيت التبعيات
npm install

# نسخ ملف البيئة
cp .env.example .env

# تحرير ملف البيئة
nano .env

# تشغيل قاعدة البيانات (Docker)
docker-compose up -d postgres redis

# إعداد قاعدة البيانات
npm run db:setup
npm run db:seed

# تشغيل الخادم
npm run dev
```

#### 3. إعداد Frontend
```bash
cd ../frontend

# تثبيت التبعيات
npm install

# نسخ ملف البيئة
cp .env.example .env

# تشغيل التطبيق
npm run dev
```

#### 4. إعداد Mobile App
```bash
cd ../mobile

# تثبيت التبعيات
npm install

# تشغيل التطبيق
npx expo start
```

### التحقق من الإعداد
```bash
# تشغيل جميع الاختبارات
npm run test:all

# تشغيل فحص الجودة
npm run lint
npm run type-check

# تشغيل فحص الأمان
npm run security:audit
```

---

## 💻 عملية التطوير

### Git Workflow

#### 1. إنشاء Branch جديد
```bash
# تحديث main branch
git checkout main
git pull upstream main

# إنشاء branch جديد
git checkout -b feature/description-of-feature
# أو
git checkout -b fix/description-of-bug
```

#### 2. أسماء الـ Branches
- `feature/feature-name` - للميزات الجديدة
- `fix/bug-name` - لإصلاح الأخطاء
- `docs/documentation-update` - لتحديث التوثيق
- `test/test-improvement` - للاختبارات
- `refactor/refactoring-description` - للتحسينات

#### 3. Commit Messages
اتبع تنسيق [Conventional Commits](https://conventionalcommits.org/):

```
type(scope): description

[optional body]

[optional footer]
```

**أنواع الـ Commits:**
- `feat`: ميزة جديدة
- `fix`: إصلاح خطأ
- `docs`: تحديث توثيق
- `style`: تحسينات تنسيق الكود
- `refactor`: تحسين الكود
- `test`: إضافة أو تحسين اختبارات
- `chore`: مهام صيانة

**أمثلة:**
```bash
git commit -m "feat(auth): add OAuth2 login support"
git commit -m "fix(api): resolve null pointer in user service"
git commit -m "docs(readme): update installation instructions"
```

---

## 📏 معايير الكود

### JavaScript/TypeScript
- 📦 استخدم **ESLint** و **Prettier**
- 🎯 استخدم **TypeScript** للـ type safety
- 📝 اكتب كود واضح ومفهوم
- 💭 أضف تعليقات للأجزاء المعقدة
- 🔄 تجنب الـ code duplication

### React/React Native
- ⚡ استخدم Functional Components و Hooks
- 🎛️ اتبع مبدأ Single Responsibility
- 📦 قسم الـ components إلى ملفات منفصلة
- 🎨 استخدم styled-components أو CSS modules
- 🧪 اكتب prop types أو TypeScript interfaces

### Backend (Node.js)
- 🔒 اتبع مبادئ الأمان
- 🏗️ استخدم layered architecture
- 📊 اكتب logs مفصلة
- 🔍 استخدم input validation
- 🚫 تجنب exposure الـ sensitive data

### التنسيق
```bash
# تشغيل Prettier
npm run format

# تشغيل ESLint
npm run lint

# إصلاح مشاكل ESLint
npm run lint:fix
```

---

## 🧪 الاختبارات

### أنواع الاختبارات المطلوبة

#### Unit Tests
```bash
# Backend
cd backend && npm test

# Frontend
cd frontend && npm test

# Mobile
cd mobile && npm test
```

#### Integration Tests
```bash
# تشغيل اختبارات التكامل
npm run test:integration
```

#### E2E Tests
```bash
# تشغيل اختبارات End-to-End
npm run test:e2e
```

### معايير التغطية
- **Unit Tests**: 90% minimum
- **Integration Tests**: 80% minimum
- **Critical paths**: 100% coverage

### كتابة الاختبارات
- 🎯 اكتب اختبارات واضحة ومفهومة
- 📝 استخدم أسماء وصفية للاختبارات
- 🔄 اجعل الاختبارات independent
- ⚡ اجعل الاختبارات سريعة
- 🧹 نظف بعد كل اختبار

---

## 📤 إرسال Pull Request

### قائمة التحقق قبل الإرسال

#### كود
- [ ] ✅ الكود يتبع معايير الـ project
- [ ] 🧪 جميع الاختبارات تعمل
- [ ] 📊 Code coverage مقبولة
- [ ] 🔒 تم فحص الثغرات الأمنية
- [ ] ⚡ تم اختبار الأداء

#### التوثيق
- [ ] 📝 تم تحديث README.md حسب الحاجة
- [ ] 📖 تم تحديث API documentation
- [ ] 💭 تم توثيق التغييرات المهمة
- [ ] 🎯 تم إضافة examples حسب الحاجة

#### Git
- [ ] 🔄 تم rebase على main branch الحديث
- [ ] 💬 commit messages واضحة ووصفية
- [ ] 🧹 تم حذف debug code
- [ ] 📁 تم تنظيم الـ commits

### عملية المراجعة

1. **Automated Checks**: CI/CD سيقوم بتشغيل الفحوصات التلقائية
2. **Code Review**: سيقوم أعضاء الفريق بمراجعة الكود
3. **Testing**: سيتم اختبار الـ PR في بيئة staging
4. **Approval**: يتطلب موافقة من 2 مراجعين على الأقل
5. **Merge**: سيتم دمج الـ PR في main branch

### نصائح للحصول على مراجعة سريعة
- 📝 اكتب وصف PR واضح ومفصل
- 🎯 اجعل الـ PR صغير ومركز
- 📸 أضف screenshots للتغييرات في UI
- 🧪 أضف تعليقات للكود المعقد
- 🔄 استجب بسرعة لملاحظات المراجعين

---

## 🐛 الإبلاغ عن الأخطاء

### قبل الإبلاغ
1. 🔍 ابحث في Issues الموجودة
2. 🧪 تأكد من إعادة إنتاج الخطأ
3. 📝 اجمع معلومات مفصلة
4. 📱 اختبر على بيئات مختلفة

### معلومات مطلوبة
- 💻 نظام التشغيل والإصدار
- 🌐 المتصفح والإصدار
- 📱 الجهاز (للـ mobile)
- 🔢 إصدار التطبيق
- 📋 خطوات إعادة الإنتاج
- 📸 Screenshots أو videos
- 📊 Error logs أو console output

### استخدام Templates
استخدم [Bug Report Template](./.github/ISSUE_TEMPLATE/bug_report.yml) للإبلاغ عن الأخطاء.

---

## ✨ طلب الميزات

### معايير قبول الميزات
- 🎯 تتماشى مع أهداف المشروع
- 👥 تفيد قاعدة عريضة من المستخدمين
- 🔧 قابلة للتنفيذ تقنياً
- 📊 لا تؤثر سلباً على الأداء
- 🔒 لا تخل بالأمان

### معلومات مطلوبة
- 🎯 وصف المشكلة التي تحلها الميزة
- 💡 الحل المقترح بالتفصيل
- 🔄 البدائل المدروسة
- 📊 التأثير على المستخدمين
- 🔧 التعقيد التقني المقدر

### استخدام Templates
استخدم [Feature Request Template](./.github/ISSUE_TEMPLATE/feature_request.yml) لطلب الميزات.

---

## 🏷️ Labels و Project Management

### Issue Labels
- 🐛 `bug` - خطأ مؤكد
- ✨ `enhancement` - ميزة أو تحسين
- 📝 `documentation` - تحديث توثيق
- ❓ `question` - سؤال أو استفسار
- 🚫 `wontfix` - لن يتم إصلاحه
- 🔄 `duplicate` - مكرر
- 👀 `needs-review` - يحتاج مراجعة
- 🏃 `in-progress` - قيد العمل

### Priority Labels
- 🔥 `critical` - أولوية عالية جداً
- ⚡ `high` - أولوية عالية
- 📊 `medium` - أولوية متوسطة
- 📝 `low` - أولوية منخفضة

### Component Labels
- 🔙 `backend` - Backend API
- 🌐 `frontend` - Frontend Web
- 📱 `mobile` - Mobile App
- 🗄️ `database` - Database
- 🔐 `auth` - Authentication
- 🚀 `ci-cd` - CI/CD Pipeline

---

## 📞 الحصول على المساعدة

### قنوات التواصل
- 💬 **GitHub Discussions**: للأسئلة العامة
- 🐛 **GitHub Issues**: للأخطاء وطلبات الميزات
- 📧 **Email**: للاستفسارات الخاصة
- 💼 **Slack**: للتواصل المباشر مع الفريق

### الاستجابة المتوقعة
- 🐛 **Critical bugs**: خلال 24 ساعة
- ⚡ **High priority**: خلال 3 أيام
- 📊 **Medium priority**: خلال أسبوع
- 📝 **Low priority**: خلال شهر

---

## 🎉 الخطوات التالية

بعد إرسال مساهمتك الأولى:
1. 🎊 استمتع بكونك جزءاً من المجتمع
2. 👀 تابع أخبار المشروع
3. 🤝 ساعد المساهمين الجدد
4. 💡 شارك أفكارك للتحسين
5. 🚀 استمر في المساهمة

---

**شكراً لك على مساهمتك في جعل mobile-to-do-app أفضل! 🙏**

*تم إنشاء هذا الدليل بحب ❤️ من قبل فريق التطوير*