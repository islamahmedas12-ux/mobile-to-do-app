'use client';

import React from 'react';
import { Bars3Icon, MagnifyingGlassIcon, BellIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { useUIStore } from '@stores/uiStore';
import { useAuthStore } from '@stores/authStore';
import Button from '@components/ui/Button';

const Header: React.FC = () => {
  const { toggleSidebar, getUnreadCount } = useUIStore();
  const { user } = useAuthStore();
  const unreadCount = getUnreadCount();

  return (
    <header className="bg-secondary-800/50 backdrop-blur-sm border-b border-secondary-700 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between h-16">
        {/* Left section */}
        <div className="flex items-center gap-4">
          {/* Sidebar toggle */}
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg text-secondary-400 hover:text-white hover:bg-secondary-700 transition-colors lg:hidden"
          >
            <Bars3Icon className="w-6 h-6" />
          </button>

          {/* Search */}
          <div className="hidden sm:block">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-secondary-400" />
              <input
                type="text"
                placeholder="البحث في المهام..."
                className="w-64 pl-10 pr-4 py-2 bg-secondary-700/50 border border-secondary-600 rounded-lg text-white placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>
        </div>

        {/* Right section */}
        <div className="flex items-center gap-3">
          {/* Mobile search */}
          <button className="p-2 rounded-lg text-secondary-400 hover:text-white hover:bg-secondary-700 transition-colors sm:hidden">
            <MagnifyingGlassIcon className="w-6 h-6" />
          </button>

          {/* Notifications */}
          <div className="relative">
            <button className="p-2 rounded-lg text-secondary-400 hover:text-white hover:bg-secondary-700 transition-colors">
              <BellIcon className="w-6 h-6" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-error-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          </div>

          {/* User menu */}
          <div className="relative">
            <button className="flex items-center gap-3 p-2 rounded-lg text-secondary-400 hover:text-white hover:bg-secondary-700 transition-colors">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-8 h-8 rounded-full border-2 border-secondary-600"
                />
              ) : (
                <UserCircleIcon className="w-8 h-8" />
              )}
              <span className="hidden md:block text-sm font-medium text-white">
                {user?.name || 'المستخدم'}
              </span>
            </button>
          </div>

          {/* Quick actions */}
          <div className="hidden lg:flex items-center gap-2">
            <Button size="sm" onClick={() => useUIStore.getState().openModal('todo')}>
              + مهمة جديدة
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;