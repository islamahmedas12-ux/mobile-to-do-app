# 📋 تعليمات إنشاء GitHub Repository

## طريقتين للإعداد

### 🚀 الطريقة الأولى: السكريبت التلقائي (مُوصى بها)

```bash
# تشغيل السكريبت التلقائي
./scripts/github-setup.sh

# أو للتحقق من المتطلبات أولاً
./scripts/github-setup.sh --check
```

### 🔧 الطريقة الثانية: الإعداد اليدوي

---

## 📋 المتطلبات الأساسية

1. **GitHub CLI** - تثبيت أداة GitHub CLI
```bash
# Ubuntu/Debian
sudo apt update && sudo apt install gh

# macOS
brew install gh

# أو تحميل من: https://cli.github.com/
```

2. **تسجيل الدخول في GitHub**
```bash
gh auth login
```

3. **Git Repository** - التأكد من وجود commits
```bash
git log --oneline -5  # للتحقق من وجود commits
```

---

## 🚀 خطوات الإنشاء اليدوي

### 1. إنشاء Repository على GitHub

#### طريقة A: باستخدام GitHub CLI (سريع)
```bash
# Repository عام
gh repo create mobile-to-do-app \
  --description "أفضل تطبيق To-Do - تطبيق إدارة المهام الأكثر تقدماً مع نسخة ويب ونسخة موبايل" \
  --public \
  --source=. \
  --remote=origin \
  --push

# أو Repository خاص
gh repo create mobile-to-do-app \
  --description "أفضل تطبيق To-Do - تطبيق إدارة المهام الأكثر تقدماً مع نسخة ويب ونسخة موبايل" \
  --private \
  --source=. \
  --remote=origin \
  --push
```

#### طريقة B: عبر موقع GitHub (تفصيلي)

1. **اذهب إلى GitHub.com**
   - سجل دخولك في GitHub
   - انقر على "New repository" أو "+" في الأعلى

2. **ملء معلومات Repository**
   - **Repository name**: `mobile-to-do-app`
   - **Description**: `أفضل تطبيق To-Do - تطبيق إدارة المهام الأكثر تقدماً مع نسخة ويب ونسخة موبايل`
   - **Visibility**: اختر Public أو Private
   - ❌ **لا تحدد** "Add a README file" (لأنه موجود بالفعل)
   - ❌ **لا تحدد** ".gitignore" (لأنه موجود بالفعل)
   - ❌ **لا تحدد** "Choose a license" (سيتم إضافته لاحقاً)

3. **انقر على "Create repository"**

### 2. ربط المشروع المحلي بـ GitHub

```bash
# إضافة remote للمشروع الجديد
git remote add origin https://github.com/YOUR_USERNAME/mobile-to-do-app.git

# التحقق من الـ remote
git remote -v

# push الكود الموجود
git branch -M main
git push -u origin main
```

### 3. إعداد Repository Settings

#### Topics/Tags
أضف الـ topics التالية في إعدادات Repository:
```
todo-app, task-management, react, react-native, nodejs, typescript,
postgresql, docker, ci-cd, mobile-app, web-app, fullstack, arabic, productivity
```

#### Branch Protection
1. اذهب إلى Settings > Branches
2. انقر "Add rule" للـ main branch
3. فعل الخيارات التالية:
   - ✅ Require pull request reviews before merging
   - ✅ Require status checks to pass before merging
   - ✅ Require branches to be up to date before merging
   - ✅ Require linear history
   - ✅ Include administrators

#### Security & Analysis
1. اذهب إلى Settings > Security & analysis
2. فعل الخيارات التالية:
   - ✅ Dependency graph
   - ✅ Dependabot alerts
   - ✅ Dependabot security updates
   - ✅ Code scanning (CodeQL analysis)
   - ✅ Secret scanning

---

## ⚙️  تكوين GitHub Actions

### التحقق من Workflows
الـ workflows التالية متوفرة ويجب أن تعمل تلقائياً:

```bash
ls -la .github/workflows/
# يجب أن ترى:
# - ci-cd.yml              (CI/CD الرئيسي)
# - security-scan.yml      (فحص الأمان)
# - performance-test.yml   (اختبار الأداء)
```

### Environment Secrets
أضف الـ secrets التالية في Repository settings:

#### Production Secrets
```
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
JWT_SECRET=your-jwt-secret
EMAIL_SMTP_HOST=smtp.gmail.com
EMAIL_SMTP_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

#### CI/CD Secrets
```
DOCKER_USERNAME=your-docker-username
DOCKER_PASSWORD=your-docker-token
DEPLOY_HOST=your-server-ip
DEPLOY_USER=your-server-user
DEPLOY_KEY=your-ssh-private-key
SLACK_WEBHOOK_URL=your-slack-webhook
```

---

## 🔗 إعداد إضافي

### Collaborators
```bash
# إضافة collaborators عبر CLI
gh api repos/YOUR_USERNAME/mobile-to-do-app/collaborators/COLLABORATOR_USERNAME \
  --method PUT \
  --field permission=push
```

### Labels إضافية
```bash
# إضافة labels مخصصة
gh label create "priority:critical" --color "d93f0b" --description "مهام حرجة"
gh label create "priority:high" --color "ff6b6b" --description "أولوية عالية"
gh label create "priority:medium" --color "feca57" --description "أولوية متوسطة"
gh label create "priority:low" --color "48dbfb" --description "أولوية منخفضة"
gh label create "type:feature" --color "a8e6cf" --description "ميزة جديدة"
gh label create "type:bug" --color "ff8b94" --description "إصلاح خطأ"
gh label create "component:backend" --color "dcedc1" --description "Backend API"
gh label create "component:frontend" --color "ffd3a5" --description "Frontend Web"
gh label create "component:mobile" --color "c7ceea" --description "Mobile App"
```

### Project Board
```bash
# إنشاء project board
gh project create --title "Mobile To-Do App Development" --body "لوحة تتبع تطوير المشروع"
```

---

## 🧪 التحقق من الإعداد

### 1. تحقق من Repository
```bash
# فتح repository في المتصفح
gh repo view --web

# عرض معلومات repository
gh repo view
```

### 2. تحقق من GitHub Actions
```bash
# عرض workflows
gh workflow list

# تشغيل workflow يدوياً (للاختبار)
gh workflow run ci-cd.yml
```

### 3. تحقق من الحماية
```bash
# محاولة push مباشر إلى main (يجب أن يفشل إذا كان محمي)
echo "test" > test.txt
git add test.txt
git commit -m "test commit"
git push origin main  # يجب أن يكون محمي
```

---

## ❗ استكشاف الأخطاء

### مشاكل شائعة وحلولها

#### 1. خطأ في تسجيل الدخول GitHub CLI
```bash
# إعادة تسجيل الدخول
gh auth logout
gh auth login --with-token < your-token.txt
```

#### 2. خطأ في push إلى Repository
```bash
# التحقق من remote URLs
git remote -v

# إعادة تعيين origin
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/mobile-to-do-app.git

# force push (استخدم بحذر)
git push -f origin main
```

#### 3. مشاكل الصلاحيات
```bash
# استخدام SSH بدلاً من HTTPS
git remote set-url origin git@github.com:YOUR_USERNAME/mobile-to-do-app.git
```

#### 4. مشاكل GitHub Actions
- تحقق من syntax الـ YAML files
- تأكد من وجود جميع secrets المطلوبة
- راجع logs في Actions tab

---

## 📞 الدعم

### موارد مفيدة
- [GitHub CLI Documentation](https://cli.github.com/manual/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Git Documentation](https://git-scm.com/doc)

### الحصول على المساعدة
```bash
# مساعدة GitHub CLI
gh help

# مساعدة لأوامر محددة
gh repo create --help
gh workflow --help
```

---

## ✅ قائمة التحقق النهائية

بعد إكمال الإعداد، تأكد من:

- [ ] ✅ تم إنشاء Repository على GitHub
- [ ] 🔗 تم ربط المشروع المحلي بـ GitHub
- [ ] 🛡️ تم إعداد branch protection للـ main
- [ ] 🏷️ تم إضافة topics مناسبة
- [ ] ⚙️ GitHub Actions workflows تعمل
- [ ] 🔒 تم إعداد security settings
- [ ] 📋 تم إنشاء issue و PR templates
- [ ] 🤝 تم إعداد CONTRIBUTING.md
- [ ] 👥 تم إضافة collaborators (حسب الحاجة)
- [ ] 🔐 تم إضافة environment secrets
- [ ] 📊 تم اختبار أول commit/push

---

🎉 **مبروك! تم إنشاء GitHub Repository بنجاح!**

الآن يمكنك البدء في العمل التعاوني والاستفادة من جميع ميزات GitHub للمشروع.