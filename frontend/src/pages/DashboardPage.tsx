'use client';

import React from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  PlusIcon,
} from '@heroicons/react/24/outline';
import {
  CheckCircleIcon as CheckCircleIconSolid,
  ClockIcon as ClockIconSolid,
  ExclamationTriangleIcon as ExclamationTriangleIconSolid,
} from '@heroicons/react/24/solid';
import Button from '@components/ui/Button';
import { useTodoStore } from '@stores/todoStore';
import { useUIStore } from '@stores/uiStore';
import { useAuthStore } from '@stores/authStore';
import { clsx } from 'clsx';

const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const { getTodoStats, getFilteredTodos } = useTodoStore();
  const { openModal } = useUIStore();

  const stats = getTodoStats();
  const recentTodos = getFilteredTodos().slice(0, 5);

  const statCards = [
    {
      title: 'المجموع',
      value: stats.total,
      icon: CheckCircleIcon,
      iconSolid: CheckCircleIconSolid,
      color: 'text-primary-500 bg-primary-500/10',
      href: '/todos',
    },
    {
      title: 'المنجزة',
      value: stats.completed,
      icon: CheckCircleIcon,
      iconSolid: CheckCircleIconSolid,
      color: 'text-success-500 bg-success-500/10',
      href: '/completed',
    },
    {
      title: 'المعلقة',
      value: stats.pending,
      icon: ClockIcon,
      iconSolid: ClockIconSolid,
      color: 'text-warning-500 bg-warning-500/10',
      href: '/pending',
    },
    {
      title: 'المتأخرة',
      value: stats.overdue,
      icon: ExclamationTriangleIcon,
      iconSolid: ExclamationTriangleIconSolid,
      color: 'text-error-500 bg-error-500/10',
      href: '/overdue',
    },
  ];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'صباح الخير';
    if (hour < 17) return 'مساء الخير';
    return 'مساء الخير';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-error-500 bg-error-500/10';
      case 'medium':
        return 'text-warning-500 bg-warning-500/10';
      case 'low':
        return 'text-success-500 bg-success-500/10';
      default:
        return 'text-secondary-500 bg-secondary-500/10';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'عالية';
      case 'medium':
        return 'متوسطة';
      case 'low':
        return 'منخفضة';
      default:
        return priority;
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="glass-dark rounded-xl p-6 border border-secondary-700">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">
              {getGreeting()}، {user?.name || 'المستخدم'}
            </h1>
            <p className="text-secondary-400 mt-1">
              لديك {stats.pending} مهام معلقة اليوم
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={() => openModal('todo')}
              className="flex items-center gap-2"
            >
              <PlusIcon className="w-4 h-4" />
              مهمة جديدة
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <Link
              key={card.title}
              to={card.href}
              className="card-hover p-6 group cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-secondary-400 text-sm font-medium">
                    {card.title}
                  </p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {card.value}
                  </p>
                </div>
                <div className={clsx('p-3 rounded-lg', card.color)}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Todos */}
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white">
                المهام الأخيرة
              </h2>
              <Link
                to="/todos"
                className="text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors"
              >
                عرض الكل
              </Link>
            </div>

            {recentTodos.length > 0 ? (
              <div className="space-y-3">
                {recentTodos.map((todo) => (
                  <div
                    key={todo.id}
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-secondary-800/50 transition-colors"
                  >
                    <div className="flex-shrink-0">
                      <div
                        className={clsx(
                          'w-4 h-4 rounded border-2 transition-colors',
                          todo.completed
                            ? 'bg-success-500 border-success-500'
                            : 'border-secondary-600 hover:border-primary-500'
                        )}
                      >
                        {todo.completed && (
                          <CheckCircleIcon className="w-full h-full text-white" />
                        )}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3
                        className={clsx(
                          'text-sm font-medium truncate',
                          todo.completed
                            ? 'text-secondary-500 line-through'
                            : 'text-white'
                        )}
                      >
                        {todo.title}
                      </h3>
                      {todo.dueDate && (
                        <p className="text-xs text-secondary-400 mt-1">
                          الموعد: {new Date(todo.dueDate).toLocaleDateString('ar')}
                        </p>
                      )}
                    </div>

                    <div className="flex-shrink-0">
                      <span
                        className={clsx(
                          'px-2 py-1 text-xs rounded-full font-medium',
                          getPriorityColor(todo.priority)
                        )}
                      >
                        {getPriorityLabel(todo.priority)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <CheckCircleIconSolid className="w-12 h-12 text-secondary-600 mx-auto mb-3" />
                <p className="text-secondary-400">لا توجد مهام بعد</p>
                <Button
                  size="sm"
                  className="mt-3"
                  onClick={() => openModal('todo')}
                >
                  أضف مهمة جديدة
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-white mb-4">
              إجراءات سريعة
            </h2>
            <div className="space-y-3">
              <Button
                variant="ghost"
                className="w-full justify-start"
                onClick={() => openModal('todo')}
              >
                <PlusIcon className="w-4 h-4 mr-2" />
                إضافة مهمة
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-start"
                onClick={() => openModal('project')}
              >
                <PlusIcon className="w-4 h-4 mr-2" />
                مشروع جديد
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-start"
                onClick={() => openModal('category')}
              >
                <PlusIcon className="w-4 h-4 mr-2" />
                تصنيف جديد
              </Button>
            </div>
          </div>

          {/* Progress Overview */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-white mb-4">
              نظرة عامة
            </h2>
            <div className="space-y-4">
              {stats.total > 0 && (
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-secondary-400">معدل الإنجاز</span>
                    <span className="text-white">
                      {Math.round((stats.completed / stats.total) * 100)}%
                    </span>
                  </div>
                  <div className="w-full bg-secondary-700 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-success-500 to-success-600 h-2 rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.round(
                          (stats.completed / stats.total) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-secondary-700">
                <div className="text-center">
                  <p className="text-2xl font-bold text-success-500">
                    {stats.completed}
                  </p>
                  <p className="text-xs text-secondary-400">منجزة</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-warning-500">
                    {stats.pending}
                  </p>
                  <p className="text-xs text-secondary-400">معلقة</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;