#!/bin/bash

# =============================================================================
# GitHub Repository Setup Script
# =============================================================================
# هذا السكريبت يساعد في إعداد repository جديد على GitHub
# للمشروع mobile-to-do-app
# =============================================================================

set -e

# ألوان للطباعة
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# معلومات المشروع
REPO_NAME="mobile-to-do-app"
DESCRIPTION="أفضل تطبيق To-Do - تطبيق إدارة المهام الأكثر تقدماً مع نسخة ويب ونسخة موبايل"
DEFAULT_BRANCH="main"

# طباعة رسالة ملونة
print_message() {
    local color=$1
    local message=$2
    echo -e "${color}${message}${NC}"
}

# طباعة العنوان الرئيسي
print_header() {
    echo ""
    echo "=================================="
    print_message $BLUE "$1"
    echo "=================================="
}

# التحقق من تثبيت GitHub CLI
check_gh_cli() {
    if ! command -v gh &> /dev/null; then
        print_message $RED "❌ GitHub CLI غير مثبت!"
        print_message $YELLOW "📥 يرجى تثبيت GitHub CLI من: https://cli.github.com/"
        echo ""
        print_message $BLUE "للتثبيت على Ubuntu/Debian:"
        echo "sudo apt update && sudo apt install gh"
        echo ""
        print_message $BLUE "للتثبيت على macOS:"
        echo "brew install gh"
        exit 1
    fi
    print_message $GREEN "✅ GitHub CLI متوفر"
}

# التحقق من تسجيل الدخول في GitHub
check_gh_auth() {
    if ! gh auth status &> /dev/null; then
        print_message $YELLOW "🔐 يجب تسجيل الدخول إلى GitHub أولاً"
        print_message $BLUE "تشغيل: gh auth login"
        gh auth login
    fi

    local user=$(gh api user --jq '.login')
    print_message $GREEN "✅ مُسجل الدخول كـ: $user"
}

# التحقق من حالة Git repository
check_git_status() {
    if [ ! -d ".git" ]; then
        print_message $RED "❌ هذا المجلد ليس git repository!"
        exit 1
    fi

    # التحقق من وجود commits
    if ! git rev-parse HEAD &> /dev/null; then
        print_message $RED "❌ لا توجد commits في المشروع!"
        print_message $YELLOW "يرجى إجراء commit أول قبل إنشاء repository"
        exit 1
    fi

    print_message $GREEN "✅ Git repository جاهز"
}

# اختيار visibility للrepository
choose_visibility() {
    echo ""
    print_message $BLUE "🔒 اختر نوع Repository:"
    echo "1) Public - مفتوح للجميع"
    echo "2) Private - خاص بك فقط"
    echo ""

    while true; do
        read -p "اختر (1 أو 2): " choice
        case $choice in
            1)
                VISIBILITY="public"
                print_message $GREEN "✅ تم اختيار Public repository"
                break
                ;;
            2)
                VISIBILITY="private"
                print_message $GREEN "✅ تم اختيار Private repository"
                break
                ;;
            *)
                print_message $RED "❌ اختيار غير صحيح! يرجى اختيار 1 أو 2"
                ;;
        esac
    done
}

# إنشاء GitHub repository
create_github_repo() {
    print_message $BLUE "🚀 إنشاء GitHub repository..."

    # تجهيز الأوامر
    local create_cmd="gh repo create $REPO_NAME"
    create_cmd="$create_cmd --description \"$DESCRIPTION\""
    create_cmd="$create_cmd --$VISIBILITY"
    create_cmd="$create_cmd --source=."
    create_cmd="$create_cmd --remote=origin"
    create_cmd="$create_cmd --push"

    # عرض الأمر الذي سيتم تنفيذه
    print_message $YELLOW "📋 الأمر الذي سيتم تنفيذه:"
    echo "$create_cmd"
    echo ""

    # تأكيد من المستخدم
    read -p "هل تريد المتابعة؟ (y/n): " confirm
    if [[ $confirm != [yY] ]]; then
        print_message $YELLOW "⏸️  تم إلغاء العملية"
        exit 0
    fi

    # تنفيذ الأمر
    eval $create_cmd

    if [ $? -eq 0 ]; then
        print_message $GREEN "✅ تم إنشاء Repository بنجاح!"
    else
        print_message $RED "❌ فشل في إنشاء Repository!"
        exit 1
    fi
}

# إعداد الـ branch protection rules
setup_branch_protection() {
    print_message $BLUE "🛡️  إعداد حماية الـ main branch..."

    # الحصول على معلومات المستخدم والمشروع
    local user=$(gh api user --jq '.login')
    local repo_full_name="$user/$REPO_NAME"

    # إعداد حماية الـ branch
    gh api repos/$repo_full_name/branches/main/protection \
        --method PUT \
        --field required_status_checks='{
            "strict": true,
            "contexts": ["CI", "Security Scan", "Code Quality"]
        }' \
        --field enforce_admins=false \
        --field required_pull_request_reviews='{
            "required_approving_review_count": 2,
            "dismiss_stale_reviews": true,
            "require_code_owner_reviews": true
        }' \
        --field restrictions=null \
        --field allow_force_pushes=false \
        --field allow_deletions=false \
        > /dev/null 2>&1

    if [ $? -eq 0 ]; then
        print_message $GREEN "✅ تم إعداد حماية الـ branch"
    else
        print_message $YELLOW "⚠️  لم يتم إعداد حماية الـ branch (قد يحتاج صلاحيات إضافية)"
    fi
}

# إعداد الـ topics/tags
setup_repository_topics() {
    print_message $BLUE "🏷️  إعداد مواضيع Repository..."

    # الحصول على معلومات المستخدم والمشروع
    local user=$(gh api user --jq '.login')
    local repo_full_name="$user/$REPO_NAME"

    # إضافة topics
    gh api repos/$repo_full_name/topics \
        --method PUT \
        --field names='[
            "todo-app",
            "task-management",
            "react",
            "react-native",
            "nodejs",
            "typescript",
            "postgresql",
            "docker",
            "ci-cd",
            "mobile-app",
            "web-app",
            "fullstack",
            "arabic",
            "productivity"
        ]' \
        > /dev/null 2>&1

    if [ $? -eq 0 ]; then
        print_message $GREEN "✅ تم إعداد مواضيع Repository"
    else
        print_message $YELLOW "⚠️  لم يتم إعداد المواضيع"
    fi
}

# إعداد GitHub Pages (إذا كان مناسباً)
setup_github_pages() {
    print_message $BLUE "📄 هل تريد تفعيل GitHub Pages للوثائق؟"
    read -p "(y/n): " enable_pages

    if [[ $enable_pages == [yY] ]]; then
        local user=$(gh api user --jq '.login')
        local repo_full_name="$user/$REPO_NAME"

        gh api repos/$repo_full_name/pages \
            --method POST \
            --field source='{"branch":"main","path":"/docs"}' \
            > /dev/null 2>&1

        if [ $? -eq 0 ]; then
            print_message $GREEN "✅ تم تفعيل GitHub Pages"
            print_message $BLUE "🌐 الرابط: https://$user.github.io/$REPO_NAME"
        else
            print_message $YELLOW "⚠️  لم يتم تفعيل GitHub Pages"
        fi
    fi
}

# إعداد webhooks للتطوير
setup_webhooks() {
    print_message $BLUE "🔗 هل تريد إعداد webhooks للتطوير؟"
    read -p "(y/n): " enable_webhooks

    if [[ $enable_webhooks == [yY] ]]; then
        print_message $YELLOW "📝 يمكن إعداد webhooks لاحقاً من إعدادات Repository"
        print_message $BLUE "مفيد للتكامل مع: Slack, Discord, أو أدوات CI/CD خارجية"
    fi
}

# عرض معلومات Repository الجديد
show_repository_info() {
    print_header "📋 معلومات Repository"

    local user=$(gh api user --jq '.login')
    local repo_url="https://github.com/$user/$REPO_NAME"

    print_message $GREEN "🎉 تم إنشاء Repository بنجاح!"
    echo ""
    echo "📊 تفاصيل Repository:"
    echo "  📁 الاسم: $REPO_NAME"
    echo "  👤 المالك: $user"
    echo "  🔒 النوع: $VISIBILITY"
    echo "  🌐 الرابط: $repo_url"
    echo ""

    print_message $BLUE "🚀 الخطوات التالية المقترحة:"
    echo "1. 👥 إضافة collaborators"
    echo "2. 🏷️  إنشاء أول release"
    echo "3. 📋 إعداد project board"
    echo "4. 🔔 تكوين notifications"
    echo "5. 🛡️  مراجعة security settings"
    echo ""

    print_message $YELLOW "📖 لفتح Repository في المتصفح:"
    echo "gh repo view --web"
}

# إعداد Git remotes
setup_git_remotes() {
    print_message $BLUE "🔗 التحقق من Git remotes..."

    # التحقق من وجود origin remote
    if git remote get-url origin &> /dev/null; then
        print_message $GREEN "✅ Origin remote موجود بالفعل"
        local origin_url=$(git remote get-url origin)
        echo "  🔗 Origin: $origin_url"
    else
        print_message $YELLOW "⚠️  لم يتم العثور على origin remote"
    fi

    # عرض جميع remotes
    echo ""
    print_message $BLUE "📋 جميع Git remotes:"
    git remote -v
}

# التحقق من GitHub Actions
check_github_actions() {
    print_message $BLUE "⚙️  التحقق من GitHub Actions workflows..."

    if [ -d ".github/workflows" ]; then
        local workflow_count=$(find .github/workflows -name "*.yml" -o -name "*.yaml" | wc -l)
        print_message $GREEN "✅ تم العثور على $workflow_count workflows"

        echo "📋 الـ Workflows المتاحة:"
        find .github/workflows -name "*.yml" -o -name "*.yaml" -exec basename {} \; | sed 's/^/  - /'

        print_message $BLUE "🔄 ستعمل الـ workflows تلقائياً عند push"
    else
        print_message $YELLOW "⚠️  لم يتم العثور على GitHub Actions workflows"
    fi
}

# الدالة الرئيسية
main() {
    print_header "🚀 إعداد GitHub Repository للمشروع"

    print_message $BLUE "مرحباً! سيقوم هذا السكريبت بإنشاء GitHub repository"
    print_message $BLUE "للمشروع: $REPO_NAME"
    echo ""

    # تشغيل الفحوصات والإعدادات
    check_gh_cli
    check_gh_auth
    check_git_status
    choose_visibility

    echo ""
    print_header "🔧 إنشاء Repository"
    create_github_repo

    echo ""
    print_header "⚙️  الإعدادات الإضافية"
    setup_branch_protection
    setup_repository_topics
    setup_github_pages
    setup_webhooks

    echo ""
    print_header "📊 التحقق من الحالة"
    setup_git_remotes
    check_github_actions

    echo ""
    show_repository_info

    print_message $GREEN "🎊 تم الانتهاء من إعداد GitHub repository بنجاح!"
}

# التحقق من وجود المتطلبات
if [ "$1" == "--check" ]; then
    print_header "🔍 فحص المتطلبات"
    check_gh_cli
    check_gh_auth
    check_git_status
    print_message $GREEN "✅ جميع المتطلبات متوفرة"
    exit 0
fi

# تشغيل السكريبت الرئيسي
main "$@"