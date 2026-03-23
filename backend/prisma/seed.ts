import { PrismaClient, Priority, TaskStatus, ThemeMode, ProjectRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data
  await prisma.activity.deleteMany();
  await prisma.attachment.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.taskTag.deleteMany();
  await prisma.taskShare.deleteMany();
  await prisma.reminder.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.task.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.category.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.userSession.deleteMany();
  await prisma.user.deleteMany();
  await prisma.appSetting.deleteMany();

  // Create demo users
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'admin@todoapp.dev',
        username: 'admin',
        firstName: 'Ahmed',
        lastName: 'Admin',
        passwordHash: await bcrypt.hash('admin123', 12),
        emailVerified: true,
        emailVerifiedAt: new Date(),
        theme: ThemeMode.DARK,
        timezone: 'Asia/Riyadh',
        locale: 'ar',
      },
    }),
    prisma.user.create({
      data: {
        email: 'user1@todoapp.dev',
        username: 'user1',
        firstName: 'Mohammed',
        lastName: 'Ali',
        passwordHash: await bcrypt.hash('user123', 12),
        emailVerified: true,
        emailVerifiedAt: new Date(),
        theme: ThemeMode.LIGHT,
        timezone: 'Asia/Dubai',
        locale: 'ar',
      },
    }),
    prisma.user.create({
      data: {
        email: 'user2@todoapp.dev',
        username: 'user2',
        firstName: 'Sarah',
        lastName: 'Hassan',
        passwordHash: await bcrypt.hash('user123', 12),
        emailVerified: true,
        emailVerifiedAt: new Date(),
        theme: ThemeMode.AUTO,
        timezone: 'Asia/Cairo',
        locale: 'ar',
      },
    }),
  ]);

  console.log('✅ Created users:', users.length);

  // Create demo projects
  const projects = await Promise.all([
    prisma.project.create({
      data: {
        name: 'مشروع تطبيق To-Do',
        description: 'تطوير أفضل تطبيق إدارة مهام على الإطلاق',
        color: '#3B82F6',
        icon: '💼',
      },
    }),
    prisma.project.create({
      data: {
        name: 'المهام الشخصية',
        description: 'المهام اليومية والأهداف الشخصية',
        color: '#10B981',
        icon: '🏠',
      },
    }),
    prisma.project.create({
      data: {
        name: 'التعلم والتطوير',
        description: 'دورات ومواد تعليمية وتطوير المهارات',
        color: '#F59E0B',
        icon: '📚',
      },
    }),
  ]);

  console.log('✅ Created projects:', projects.length);

  // Add project members
  await Promise.all([
    // Ahmed as owner of all projects
    prisma.projectMember.create({
      data: {
        userId: users[0].id,
        projectId: projects[0].id,
        role: ProjectRole.OWNER,
      },
    }),
    prisma.projectMember.create({
      data: {
        userId: users[0].id,
        projectId: projects[1].id,
        role: ProjectRole.OWNER,
      },
    }),
    prisma.projectMember.create({
      data: {
        userId: users[0].id,
        projectId: projects[2].id,
        role: ProjectRole.OWNER,
      },
    }),
    // User1 as member of work project
    prisma.projectMember.create({
      data: {
        userId: users[1].id,
        projectId: projects[0].id,
        role: ProjectRole.MEMBER,
      },
    }),
    // User2 as member of work project
    prisma.projectMember.create({
      data: {
        userId: users[2].id,
        projectId: projects[0].id,
        role: ProjectRole.MEMBER,
      },
    }),
  ]);

  console.log('✅ Added project members');

  // Create categories
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: 'تطوير البرمجيات',
        color: '#8B5CF6',
        icon: '💻',
        projectId: projects[0].id,
      },
    }),
    prisma.category.create({
      data: {
        name: 'التصميم',
        color: '#EC4899',
        icon: '🎨',
        projectId: projects[0].id,
      },
    }),
    prisma.category.create({
      data: {
        name: 'الاختبارات',
        color: '#06B6D4',
        icon: '🧪',
        projectId: projects[0].id,
      },
    }),
    prisma.category.create({
      data: {
        name: 'المنزل',
        color: '#84CC16',
        icon: '🏡',
        projectId: projects[1].id,
      },
    }),
    prisma.category.create({
      data: {
        name: 'العمل',
        color: '#F97316',
        icon: '💼',
        projectId: projects[1].id,
      },
    }),
    prisma.category.create({
      data: {
        name: 'الصحة',
        color: '#EF4444',
        icon: '🏥',
        projectId: projects[1].id,
      },
    }),
  ]);

  console.log('✅ Created categories:', categories.length);

  // Create tags
  const tags = await Promise.all([
    prisma.tag.create({
      data: {
        name: 'عاجل',
        color: '#DC2626',
        userId: users[0].id,
      },
    }),
    prisma.tag.create({
      data: {
        name: 'مهم',
        color: '#D97706',
        userId: users[0].id,
      },
    }),
    prisma.tag.create({
      data: {
        name: 'اجتماع',
        color: '#0891B2',
        userId: users[0].id,
      },
    }),
    prisma.tag.create({
      data: {
        name: 'مراجعة',
        color: '#7C3AED',
        userId: users[0].id,
      },
    }),
    prisma.tag.create({
      data: {
        name: 'إبداعي',
        color: '#059669',
        userId: users[0].id,
      },
    }),
  ]);

  console.log('✅ Created tags:', tags.length);

  // Create demo tasks
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const tasks = await Promise.all([
    // Project tasks
    prisma.task.create({
      data: {
        title: 'إعداد قاعدة البيانات',
        description: 'تصميم وإعداد schema قاعدة البيانات للمشروع',
        priority: Priority.HIGH,
        status: TaskStatus.DONE,
        userId: users[0].id,
        projectId: projects[0].id,
        categoryId: categories[0].id,
        estimatedMinutes: 180,
        actualMinutes: 165,
        completedAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
        sortOrder: 1,
      },
    }),
    prisma.task.create({
      data: {
        title: 'تطوير API للمصادقة',
        description: 'إنشاء endpoints للتسجيل وتسجيل الدخول والمصادقة',
        priority: Priority.HIGH,
        status: TaskStatus.IN_PROGRESS,
        userId: users[1].id,
        projectId: projects[0].id,
        categoryId: categories[0].id,
        dueDate: tomorrow,
        estimatedMinutes: 240,
        sortOrder: 2,
      },
    }),
    prisma.task.create({
      data: {
        title: 'تصميم واجهة المستخدم الرئيسية',
        description: 'تصميم وتطوير الشاشة الرئيسية للتطبيق',
        priority: Priority.MEDIUM,
        status: TaskStatus.TODO,
        userId: users[2].id,
        projectId: projects[0].id,
        categoryId: categories[1].id,
        dueDate: nextWeek,
        estimatedMinutes: 300,
        sortOrder: 3,
      },
    }),
    prisma.task.create({
      data: {
        title: 'كتابة اختبارات الوحدة',
        description: 'إنشاء اختبارات شاملة لجميع وحدات النظام',
        priority: Priority.MEDIUM,
        status: TaskStatus.TODO,
        userId: users[1].id,
        projectId: projects[0].id,
        categoryId: categories[2].id,
        dueDate: nextWeek,
        estimatedMinutes: 180,
        sortOrder: 4,
      },
    }),
    // Personal tasks
    prisma.task.create({
      data: {
        title: 'شراء احتياجات المنزل',
        description: 'شراء مواد غذائية ومستلزمات منزلية',
        priority: Priority.MEDIUM,
        status: TaskStatus.TODO,
        userId: users[0].id,
        projectId: projects[1].id,
        categoryId: categories[3].id,
        dueDate: tomorrow,
        estimatedMinutes: 60,
        sortOrder: 1,
      },
    }),
    prisma.task.create({
      data: {
        title: 'موعد طبيب الأسنان',
        description: 'فحص دوري وتنظيف',
        priority: Priority.HIGH,
        status: TaskStatus.TODO,
        userId: users[0].id,
        projectId: projects[1].id,
        categoryId: categories[5].id,
        dueDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
        estimatedMinutes: 90,
        sortOrder: 2,
      },
    }),
    // Learning tasks
    prisma.task.create({
      data: {
        title: 'دراسة TypeScript المتقدم',
        description: 'إكمال دورة TypeScript المتقدم على الإنترنت',
        priority: Priority.LOW,
        status: TaskStatus.IN_PROGRESS,
        userId: users[0].id,
        projectId: projects[2].id,
        startDate: now,
        dueDate: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
        estimatedMinutes: 600,
        sortOrder: 1,
      },
    }),
  ]);

  console.log('✅ Created tasks:', tasks.length);

  // Add task tags
  await Promise.all([
    prisma.taskTag.create({
      data: { taskId: tasks[0].id, tagId: tags[1].id }, // إعداد قاعدة البيانات - مهم
    }),
    prisma.taskTag.create({
      data: { taskId: tasks[1].id, tagId: tags[0].id }, // تطوير API - عاجل
    }),
    prisma.taskTag.create({
      data: { taskId: tasks[1].id, tagId: tags[1].id }, // تطوير API - مهم
    }),
    prisma.taskTag.create({
      data: { taskId: tasks[2].id, tagId: tags[4].id }, // تصميم واجهة - إبداعي
    }),
    prisma.taskTag.create({
      data: { taskId: tasks[3].id, tagId: tags[3].id }, // اختبارات - مراجعة
    }),
    prisma.taskTag.create({
      data: { taskId: tasks[5].id, tagId: tags[1].id }, // موعد طبيب - مهم
    }),
  ]);

  console.log('✅ Added task tags');

  // Create subtasks
  const subtask1 = await prisma.task.create({
    data: {
      title: 'إنشاء جدول المستخدمين',
      description: 'تصميم جدول المستخدمين مع جميع الحقول المطلوبة',
      priority: Priority.MEDIUM,
      status: TaskStatus.DONE,
      userId: users[0].id,
      projectId: projects[0].id,
      categoryId: categories[0].id,
      parentId: tasks[0].id,
      completedAt: new Date(now.getTime() - 3 * 60 * 60 * 1000),
      estimatedMinutes: 45,
      actualMinutes: 40,
      sortOrder: 1,
    },
  });

  const subtask2 = await prisma.task.create({
    data: {
      title: 'إنشاء جدول المهام',
      description: 'تصميم جدول المهام مع العلاقات',
      priority: Priority.MEDIUM,
      status: TaskStatus.DONE,
      userId: users[0].id,
      projectId: projects[0].id,
      categoryId: categories[0].id,
      parentId: tasks[0].id,
      completedAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      estimatedMinutes: 60,
      actualMinutes: 55,
      sortOrder: 2,
    },
  });

  console.log('✅ Created subtasks');

  // Create demo comments
  await Promise.all([
    prisma.comment.create({
      data: {
        content: 'تم إكمال تصميم قاعدة البيانات بنجاح. جاهز للمرحلة التالية!',
        taskId: tasks[0].id,
        userId: users[0].id,
      },
    }),
    prisma.comment.create({
      data: {
        content: 'أحتاج مساعدة في تنفيذ JWT authentication. هل يمكن مراجعة الكود؟',
        taskId: tasks[1].id,
        userId: users[1].id,
      },
    }),
    prisma.comment.create({
      data: {
        content: 'سأراجع الكود غداً وأقدم الملاحظات.',
        taskId: tasks[1].id,
        userId: users[0].id,
      },
    }),
  ]);

  console.log('✅ Created comments');

  // Create demo activities
  await Promise.all([
    prisma.activity.create({
      data: {
        action: 'TASK_CREATED',
        taskId: tasks[0].id,
        userId: users[0].id,
        details: { taskTitle: tasks[0].title },
      },
    }),
    prisma.activity.create({
      data: {
        action: 'TASK_COMPLETED',
        taskId: tasks[0].id,
        userId: users[0].id,
        details: { taskTitle: tasks[0].title, completedAt: tasks[0].completedAt },
      },
    }),
    prisma.activity.create({
      data: {
        action: 'COMMENT_ADDED',
        taskId: tasks[1].id,
        userId: users[1].id,
        details: { taskTitle: tasks[1].title },
      },
    }),
    prisma.activity.create({
      data: {
        action: 'PROJECT_CREATED',
        userId: users[0].id,
        details: { projectName: projects[0].name },
      },
    }),
  ]);

  console.log('✅ Created activities');

  // Create demo notifications
  await Promise.all([
    prisma.notification.create({
      data: {
        type: 'TASK_DUE',
        title: 'مهمة تستحق الإكمال قريباً',
        message: 'مهمة "تطوير API للمصادقة" تستحق الإكمال غداً',
        userId: users[1].id,
        data: { taskId: tasks[1].id, dueDate: tasks[1].dueDate },
      },
    }),
    prisma.notification.create({
      data: {
        type: 'COMMENT_ADDED',
        title: 'تعليق جديد',
        message: 'تم إضافة تعليق جديد على مهمتك',
        userId: users[1].id,
        data: { taskId: tasks[1].id },
      },
    }),
  ]);

  console.log('✅ Created notifications');

  // Create app settings
  await Promise.all([
    prisma.appSetting.create({
      data: {
        key: 'app_name',
        value: 'Todo App',
        type: 'STRING',
      },
    }),
    prisma.appSetting.create({
      data: {
        key: 'app_version',
        value: '1.0.0',
        type: 'STRING',
      },
    }),
    prisma.appSetting.create({
      data: {
        key: 'max_file_size',
        value: '10485760',
        type: 'NUMBER',
      },
    }),
    prisma.appSetting.create({
      data: {
        key: 'enable_notifications',
        value: 'true',
        type: 'BOOLEAN',
      },
    }),
  ]);

  console.log('✅ Created app settings');

  console.log('🎉 Database seeding completed successfully!');
  console.log('\n📊 Summary:');
  console.log(`   Users: ${users.length}`);
  console.log(`   Projects: ${projects.length}`);
  console.log(`   Categories: ${categories.length}`);
  console.log(`   Tags: ${tags.length}`);
  console.log(`   Tasks: ${tasks.length + 2} (including subtasks)`);
  console.log('\n🔑 Demo Credentials:');
  console.log('   Admin: admin@todoapp.dev / admin123');
  console.log('   User1: user1@todoapp.dev / user123');
  console.log('   User2: user2@todoapp.dev / user123');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });