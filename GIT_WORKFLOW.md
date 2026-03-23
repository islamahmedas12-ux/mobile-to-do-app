# استراتيجية Git Workflow للمشروع

## 🌿 فروع Git المتاحة

### الفروع الرئيسية

#### `main`
- **الغرض**: الكود الإنتاجي المستقر
- **الحماية**: Protected branch
- **التحديث**: فقط عبر Pull Requests من `release/*`
- **النشر**: تلقائي إلى Production عند كل merge

#### `develop`
- **الغرض**: فرع التطوير الرئيسي
- **التحديث**: من feature branches
- **الاختبارات**: تشغيل تلقائي لجميع الاختبارات
- **النشر**: تلقائي إلى Staging environment

### فروع الميزات (Feature Branches)

#### `feature/backend-setup`
- **المسؤول**: Backend Developer
- **المهام**:
  - إعداد Express.js server
  - تصميم قاعدة البيانات
  - API endpoints أساسية
  - نظام المصادقة

#### `feature/frontend-setup`
- **المسؤول**: Frontend Developer
- **المهام**:
  - إعداد React application
  - Component library أساسية
  - State management
  - API integration

#### `feature/mobile-setup`
- **المسؤول**: Frontend Developer (Mobile)
- **المهام**:
  - إعداد React Native app
  - Navigation setup
  - Native modules configuration
  - Platform-specific features

#### `feature/database-design`
- **المسؤول**: Backend Developer
- **المهام**:
  - Database schema design
  - Migrations setup
  - Seed data
  - Performance optimization

#### `feature/devops-setup`
- **المسؤول**: DevOps Engineer
- **المهام**:
  - Docker configuration
  - CI/CD pipeline
  - Infrastructure setup
  - Monitoring tools

---

## 🔄 Git Workflow Process

### 1. إنشاء feature branch
```bash
git checkout develop
git pull origin develop
git checkout -b feature/your-feature-name
```

### 2. التطوير
```bash
# العمل على الميزة
git add .
git commit -m "feat: add new feature description"

# دفع التحديثات بانتظام
git push origin feature/your-feature-name
```

### 3. Pull Request Process
1. **إنشاء PR**: من feature branch إلى `develop`
2. **Code Review**: من قبل team lead أو senior developer
3. **Automated Tests**: يجب أن تنجح جميع الاختبارات
4. **Manual Testing**: اختبار يدوي للميزة الجديدة
5. **Merge**: بعد الموافقة على جميع المراجعات

### 4. Release Process
```bash
# إنشاء release branch من develop
git checkout develop
git checkout -b release/v1.0.0

# إجراء اختبارات نهائية وإصلاحات
git commit -m "fix: final bug fixes for release"

# Merge إلى main للنشر
git checkout main
git merge release/v1.0.0
git tag v1.0.0

# Merge back إلى develop
git checkout develop
git merge release/v1.0.0
```

---

## 📝 Commit Message Format

نستخدم [Conventional Commits](https://www.conventionalcommits.org/) standard:

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### Types المسموحة:
- `feat`: ميزة جديدة
- `fix`: إصلاح خطأ
- `docs`: تحديث التوثيق
- `style`: تغييرات في التنسيق (لا تؤثر على المعنى)
- `refactor`: إعادة هيكلة الكود
- `perf`: تحسين الأداء
- `test`: إضافة أو تحديث الاختبارات
- `chore`: مهام صيانة
- `ci`: تغييرات في CI/CD
- `build`: تغييرات في نظام البناء

### أمثلة:
```bash
git commit -m "feat(auth): add JWT authentication system"
git commit -m "fix(api): resolve user data validation error"
git commit -m "docs(readme): update installation instructions"
git commit -m "test(user): add unit tests for user service"
```

---

## 🛡️ Branch Protection Rules

### Main Branch
- ✅ Require pull request reviews (2 reviewers)
- ✅ Require status checks to pass
- ✅ Require branches to be up to date
- ✅ Restrict pushes
- ✅ Require signed commits

### Develop Branch
- ✅ Require pull request reviews (1 reviewer)
- ✅ Require status checks to pass
- ✅ Require branches to be up to date

---

## 🚀 CI/CD Integration

### Automated Checks
- **Linting**: ESLint, Prettier
- **Type Checking**: TypeScript
- **Unit Tests**: Jest
- **Integration Tests**: Supertest
- **Security Scan**: npm audit, Snyk
- **Build Verification**: Successful build for all environments

### Deployment Pipeline
```
Feature Branch → Develop → Staging → Release → Main → Production
```

---

## 👥 Team Responsibilities

### Backend Developer
- Review PRs للـ backend code
- Maintain database migrations
- API documentation updates

### Frontend Developer
- Review PRs للـ frontend/mobile code
- UI/UX consistency checks
- Performance monitoring

### DevOps Engineer
- CI/CD pipeline maintenance
- Infrastructure updates
- Security compliance

### Tester
- Manual testing للـ feature branches
- Test automation
- Quality assurance sign-off

---

## 🔧 Useful Git Commands

### التزامن مع التحديثات
```bash
# تحديث الفرع الحالي
git pull origin current-branch

# تحديث develop وإعادة base
git checkout develop
git pull origin develop
git checkout feature/your-branch
git rebase develop
```

### إدارة التعارضات
```bash
# حل التعارضات يدوياً ثم:
git add .
git rebase --continue
```

### تنظيف الفروع
```bash
# حذف الفروع المدموجة محلياً
git branch --merged | grep -v "\*\|main\|develop" | xargs -n 1 git branch -d

# حذف الفروع البعيدة المحذوفة
git remote prune origin
```

---

## 📊 Git Hooks

### Pre-commit Hooks
- Linting check
- Type checking
- Unit tests
- Commit message format validation

### Pre-push Hooks
- Integration tests
- Build verification
- Security scan

---

## 🔍 Code Review Checklist

### للمراجع:
- [ ] الكود يتبع المعايير المحددة
- [ ] الاختبارات تغطي التغييرات الجديدة
- [ ] لا توجد مشاكل أمان واضحة
- [ ] Performance implications تم تقييمها
- [ ] التوثيق محدث حسب الحاجة

### للمطور:
- [ ] Self-review للكود قبل الـ PR
- [ ] جميع الاختبارات تعمل محلياً
- [ ] الـ commit messages واضحة
- [ ] Breaking changes موثقة
- [ ] Dependencies الجديدة مبررة

---

## 🆘 استراتيجية الطوارئ

### Hotfix للإنتاج
```bash
# إنشاء hotfix من main
git checkout main
git checkout -b hotfix/critical-fix

# إجراء الإصلاح
git commit -m "hotfix: resolve critical production issue"

# Merge إلى main
git checkout main
git merge hotfix/critical-fix
git tag v1.0.1

# Merge إلى develop أيضاً
git checkout develop
git merge hotfix/critical-fix
```

### Rollback السريع
```bash
# العودة للإصدار السابق
git checkout main
git revert HEAD
git push origin main
```

---

**آخر تحديث**: 23 مارس 2026
**المسؤول**: أحمد، مدير المشاريع