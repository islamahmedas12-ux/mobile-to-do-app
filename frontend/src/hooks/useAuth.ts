import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@stores/authStore';
import { useUIStore } from '@stores/uiStore';
import { authService } from '@services/authService';
import { LoginCredentials, RegisterData } from '@/types';

export const useAuth = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, login, logout: authLogout, setLoading } = useAuthStore();
  const { addNotification } = useUIStore();
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Monitor network connection
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loginUser = async (credentials: LoginCredentials) => {
    if (!isOnline) {
      throw new Error('لا يوجد اتصال بالإنترنت. يرجى التحقق من الاتصال والمحاولة مرة أخرى.');
    }

    try {
      setLoading(true);

      const response = await authService.login(credentials);

      // Store refresh token if remember me is checked
      if (credentials.rememberMe && response.refreshToken) {
        localStorage.setItem('refresh_token', response.refreshToken);
      }

      login(response.user, response.token);

      addNotification({
        title: 'تم تسجيل الدخول بنجاح',
        message: `أهلاً بك ${response.user.name}`,
        type: 'success',
        read: false,
        userId: response.user.id,
        createdAt: new Date().toISOString(),
      });

      navigate('/', { replace: true });
      return response;
    } catch (error: any) {
      const errorMessage = error.message || 'حدث خطأ أثناء تسجيل الدخول';

      addNotification({
        title: 'خطأ في تسجيل الدخول',
        message: errorMessage,
        type: 'error',
        read: false,
        userId: '',
        createdAt: new Date().toISOString(),
      });

      throw error;
    } finally {
      setLoading(false);
    }
  };

  const registerUser = async (data: RegisterData) => {
    if (!isOnline) {
      throw new Error('لا يوجد اتصال بالإنترنت. يرجى التحقق من الاتصال والمحاولة مرة أخرى.');
    }

    try {
      setLoading(true);

      const registerData: RegisterData = {
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        password: data.password,
        confirmPassword: data.confirmPassword,
      };

      const response = await authService.register(registerData);

      // Auto login after successful registration
      login(response.user, response.token);

      addNotification({
        title: 'تم إنشاء الحساب بنجاح',
        message: `أهلاً بك ${response.user.name}! تم إنشاء حسابك بنجاح`,
        type: 'success',
        read: false,
        userId: response.user.id,
        createdAt: new Date().toISOString(),
      });

      navigate('/', { replace: true });
      return response;
    } catch (error: any) {
      const errorMessage = error.message || 'حدث خطأ أثناء إنشاء الحساب';

      addNotification({
        title: 'خطأ في إنشاء الحساب',
        message: errorMessage,
        type: 'error',
        read: false,
        userId: '',
        createdAt: new Date().toISOString(),
      });

      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      // Silent error for logout
      console.error('Logout error:', error);
    } finally {
      authLogout();
      navigate('/login', { replace: true });

      addNotification({
        title: 'تم تسجيل الخروج',
        message: 'تم تسجيل خروجك بنجاح',
        type: 'info',
        read: false,
        userId: '',
        createdAt: new Date().toISOString(),
      });
    }
  };

  const forgotPassword = async (email: string) => {
    if (!isOnline) {
      throw new Error('لا يوجد اتصال بالإنترنت. يرجى التحقق من الاتصال والمحاولة مرة أخرى.');
    }

    try {
      await authService.requestPasswordReset(email.trim().toLowerCase());

      addNotification({
        title: 'تم إرسال رابط إعادة تعيين كلمة المرور',
        message: `تم إرسال رابط إعادة تعيين كلمة المرور إلى ${email}`,
        type: 'success',
        read: false,
        userId: '',
        createdAt: new Date().toISOString(),
      });
    } catch (error: any) {
      const errorMessage = error.message || 'حدث خطأ أثناء إرسال رابط إعادة تعيين كلمة المرور';

      addNotification({
        title: 'خطأ في إرسال رابط إعادة التعيين',
        message: errorMessage,
        type: 'error',
        read: false,
        userId: '',
        createdAt: new Date().toISOString(),
      });

      throw error;
    }
  };

  const resetPassword = async (token: string, password: string, confirmPassword: string) => {
    if (!isOnline) {
      throw new Error('لا يوجد اتصال بالإنترنت. يرجى التحقق من الاتصال والمحاولة مرة أخرى.');
    }

    try {
      await authService.resetPassword({
        token,
        password,
        confirmPassword,
      });

      addNotification({
        title: 'تم تغيير كلمة المرور بنجاح',
        message: 'يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة',
        type: 'success',
        read: false,
        userId: '',
        createdAt: new Date().toISOString(),
      });

      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (error: any) {
      const errorMessage = error.message || 'حدث خطأ أثناء إعادة تعيين كلمة المرور';

      addNotification({
        title: 'خطأ في إعادة تعيين كلمة المرور',
        message: errorMessage,
        type: 'error',
        read: false,
        userId: '',
        createdAt: new Date().toISOString(),
      });

      throw error;
    }
  };

  const checkEmailAvailability = async (email: string): Promise<boolean> => {
    if (!email || !email.includes('@')) return true;

    try {
      const result = await authService.checkEmailAvailability(email);
      return result.available;
    } catch (error) {
      console.error('Email check failed:', error);
      return true; // Assume available on error
    }
  };

  return {
    user,
    isAuthenticated,
    isOnline,
    loginUser,
    registerUser,
    logout,
    forgotPassword,
    resetPassword,
    checkEmailAvailability,
  };
};