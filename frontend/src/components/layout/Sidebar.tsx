'use client';

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { clsx } from 'clsx';
import {
  HomeIcon,
  CheckCircleIcon,
  CalendarIcon,
  FolderIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  ListBulletIcon,
  TagIcon,
} from '@heroicons/react/24/outline';
import {
  HomeIcon as HomeIconSolid,
  CheckCircleIcon as CheckCircleIconSolid,
  CalendarIcon as CalendarIconSolid,
  FolderIcon as FolderIconSolid,
  ChartBarIcon as ChartBarIconSolid,
  Cog6ToothIcon as Cog6ToothIconSolid,
  ListBulletIcon as ListBulletIconSolid,
  TagIcon as TagIconSolid,
} from '@heroicons/react/24/solid';
import { useUIStore } from '@stores/uiStore';
import { useTodoStore } from '@stores/todoStore';

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  iconSolid: React.ElementType;
  count?: number;
}

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { sidebarOpen } = useUIStore();
  const { getTodoStats } = useTodoStore();
  const stats = getTodoStats();

  const navigation: NavItem[] = [
    {
      name: 'الرئيسية',
      href: '/',
      icon: HomeIcon,
      iconSolid: HomeIconSolid,
    },
    {
      name: 'جميع المهام',
      href: '/todos',
      icon: ListBulletIcon,
      iconSolid: ListBulletIconSolid,
      count: stats.total,
    },
    {
      name: 'المنجزة',
      href: '/completed',
      icon: CheckCircleIcon,
      iconSolid: CheckCircleIconSolid,
      count: stats.completed,
    },
    {
      name: 'المعلقة',
      href: '/pending',
      icon: CalendarIcon,
      iconSolid: CalendarIconSolid,
      count: stats.pending,
    },
    {
      name: 'المشاريع',
      href: '/projects',
      icon: FolderIcon,
      iconSolid: FolderIconSolid,
    },
    {
      name: 'التصنيفات',
      href: '/categories',
      icon: TagIcon,
      iconSolid: TagIconSolid,
    },
    {
      name: 'الإحصائيات',
      href: '/analytics',
      icon: ChartBarIcon,
      iconSolid: ChartBarIconSolid,
    },
  ];

  const bottomNavigation: NavItem[] = [
    {
      name: 'الإعدادات',
      href: '/settings',
      icon: Cog6ToothIcon,
      iconSolid: Cog6ToothIconSolid,
    },
  ];

  const isActive = (href: string) => {
    if (href === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(href);
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-center h-16 px-4 border-b border-secondary-700">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <CheckCircleIconSolid className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white">TodoApp</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-8">
        <div>
          <ul className="space-y-2">
            {navigation.map((item) => {
              const active = isActive(item.href);
              const Icon = active ? item.iconSolid : item.icon;

              return (
                <li key={item.name}>
                  <Link
                    to={item.href}
                    className={clsx(
                      'flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors group',
                      {
                        'bg-primary-600 text-white shadow-lg shadow-primary-600/20':
                          active,
                        'text-secondary-300 hover:text-white hover:bg-secondary-800':
                          !active,
                      }
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-5 h-5" />
                      <span>{item.name}</span>
                    </div>
                    {item.count !== undefined && item.count > 0 && (
                      <span
                        className={clsx(
                          'px-2 py-0.5 text-xs rounded-full',
                          {
                            'bg-white/20 text-white': active,
                            'bg-secondary-700 text-secondary-300 group-hover:bg-secondary-600 group-hover:text-white':
                              !active,
                          }
                        )}
                      >
                        {item.count}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Bottom navigation */}
      <div className="px-4 pb-4 border-t border-secondary-700 pt-4">
        <ul className="space-y-2">
          {bottomNavigation.map((item) => {
            const active = isActive(item.href);
            const Icon = active ? item.iconSolid : item.icon;

            return (
              <li key={item.name}>
                <Link
                  to={item.href}
                  className={clsx(
                    'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                    {
                      'bg-primary-600 text-white shadow-lg shadow-primary-600/20':
                        active,
                      'text-secondary-300 hover:text-white hover:bg-secondary-800':
                        !active,
                    }
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div
        className={clsx(
          'hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:w-64 lg:bg-secondary-800/50 lg:backdrop-blur-sm lg:border-r lg:border-secondary-700 transition-transform duration-300',
          {
            'lg:translate-x-0': sidebarOpen,
            'lg:-translate-x-full': !sidebarOpen,
          }
        )}
      >
        <SidebarContent />
      </div>

      {/* Mobile sidebar */}
      <div
        className={clsx(
          'fixed inset-y-0 left-0 z-50 w-64 bg-secondary-800/95 backdrop-blur-sm border-r border-secondary-700 transform transition-transform duration-300 ease-in-out lg:hidden',
          {
            'translate-x-0': sidebarOpen,
            '-translate-x-full': !sidebarOpen,
          }
        )}
      >
        <SidebarContent />
      </div>
    </>
  );
};

export default Sidebar;