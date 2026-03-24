'use client';

import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Layout components
import Layout from '@components/layout/Layout';

// Pages
import LoginPage from '@pages/auth/LoginPage';
import RegisterPage from '@pages/auth/RegisterPage';
import ForgotPasswordPage from '@pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '@pages/auth/ResetPasswordPage';
import DashboardPage from '@pages/DashboardPage';

// Stores
import { useAuthStore } from '@stores/authStore';
import { useUIStore } from '@stores/uiStore';

// Providers and utilities
import { authService } from '@services/authService';

// Loading component
const LoadingScreen: React.FC = () => (
  <div className="min-h-screen bg-secondary-900 flex items-center justify-center">
    <div className="text-center">
      <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
      <p className="text-white text-lg">جاري التحميل...</p>
    </div>
  </div>
);

// Protected route wrapper
interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Public route wrapper (redirect to dashboard if authenticated)
interface PublicRouteProps {
  children: React.ReactNode;
}

const PublicRoute: React.FC<PublicRouteProps> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  const { isAuthenticated, setUser, setToken, setLoading, logout } = useAuthStore();
  const { setTheme, theme } = useUIStore();
  const [initialLoading, setInitialLoading] = React.useState(true);

  // Initialize app
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Apply theme on app start
        setTheme(theme);

        // Check if user is authenticated
        const token = localStorage.getItem('auth_token');
        if (token) {
          setLoading(true);

          try {
            // Verify token and get user data
            const user = await authService.getProfile();
            setUser(user);
            setToken(token);
          } catch (error) {
            // Token is invalid, clear it
            logout();
          }
        }
      } catch (error) {
        console.error('App initialization error:', error);
      } finally {
        setLoading(false);
        setInitialLoading(false);
      }
    };

    initializeApp();
  }, [setUser, setToken, setLoading, logout, setTheme, theme]);

  // Show loading screen during initial app load
  if (initialLoading) {
    return <LoadingScreen />;
  }

  return (
    <div className="App">
      {/* Toast notifications */}
      <Toaster
        position="top-left"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#27272a',
            color: '#ffffff',
            border: '1px solid #3f3f46',
            borderRadius: '8px',
            fontSize: '14px',
          },
          success: {
            style: {
              border: '1px solid #22c55e',
            },
            iconTheme: {
              primary: '#22c55e',
              secondary: '#ffffff',
            },
          },
          error: {
            style: {
              border: '1px solid #ef4444',
            },
            iconTheme: {
              primary: '#ef4444',
              secondary: '#ffffff',
            },
          },
        }}
      />

      {/* Main app routes */}
      <Routes>
        {/* Public routes */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <RegisterPage />
            </PublicRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <PublicRoute>
              <ForgotPasswordPage />
            </PublicRoute>
          }
        />
        <Route
          path="/reset-password"
          element={
            <PublicRoute>
              <ResetPasswordPage />
            </PublicRoute>
          }
        />

        {/* Protected routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout>
                <DashboardPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/todos"
          element={
            <ProtectedRoute>
              <Layout>
                <div className="text-white">صفحة المهام قيد التطوير</div>
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/completed"
          element={
            <ProtectedRoute>
              <Layout>
                <div className="text-white">صفحة المهام المنجزة قيد التطوير</div>
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/pending"
          element={
            <ProtectedRoute>
              <Layout>
                <div className="text-white">صفحة المهام المعلقة قيد التطوير</div>
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects"
          element={
            <ProtectedRoute>
              <Layout>
                <div className="text-white">صفحة المشاريع قيد التطوير</div>
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/categories"
          element={
            <ProtectedRoute>
              <Layout>
                <div className="text-white">صفحة التصنيفات قيد التطوير</div>
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/analytics"
          element={
            <ProtectedRoute>
              <Layout>
                <div className="text-white">صفحة الإحصائيات قيد التطوير</div>
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Layout>
                <div className="text-white">صفحة الإعدادات قيد التطوير</div>
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Catch-all route */}
        <Route
          path="*"
          element={
            isAuthenticated ? (
              <Navigate to="/" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </div>
  );
};

export default App;