import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import {
  TextInput,
  Button,
  HelperText,
  IconButton,
} from 'react-native-paper';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { authService } from '../../services/authService';
import { colors, spacing, typography } from '../../styles/theme';
import { globalStyles } from '../../styles/global';

type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

type ForgotPasswordScreenNavigationProp = StackNavigationProp<
  AuthStackParamList,
  'ForgotPassword'
>;

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, 'البريد الإلكتروني مطلوب')
    .email('البريد الإلكتروني غير صحيح'),
});

type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordScreen() {
  const navigation = useNavigation<ForgotPasswordScreenNavigationProp>();
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data: ForgotPasswordForm) => {
    try {
      setIsLoading(true);
      await authService.forgotPassword(data.email);
      setEmailSent(true);
    } catch (error: any) {
      Alert.alert(
        'خطأ',
        error.response?.data?.message || 'فشل في إرسال رابط إعادة تعيين كلمة المرور'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    const email = getValues('email');
    if (!email) return;

    try {
      setIsLoading(true);
      await authService.forgotPassword(email);
      Alert.alert('تم الإرسال', 'تم إرسال رابط إعادة التعيين مرة أخرى');
    } catch (error: any) {
      Alert.alert('خطأ', 'فشل في إعادة الإرسال');
    } finally {
      setIsLoading(false);
    }
  };

  if (emailSent) {
    return (
      <SafeAreaView style={globalStyles.container}>
        <View style={styles.container}>
          <View style={styles.header}>
            <IconButton
              icon="arrow-left"
              size={24}
              iconColor={colors.zinc[300]}
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            />
          </View>

          <View style={styles.successContainer}>
            <View style={styles.iconContainer}>
              <IconButton
                icon="email-check"
                size={64}
                iconColor={colors.indigo[500]}
              />
            </View>

            <Text style={styles.successTitle}>تم إرسال الرابط</Text>
            <Text style={styles.successMessage}>
              تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.
              يرجى فحص صندوق الوارد والتحقق من مجلد الرسائل غير المرغوب فيها.
            </Text>

            <View style={styles.actionButtons}>
              <Button
                mode="contained"
                onPress={() => navigation.navigate('Login')}
                style={styles.button}
                contentStyle={styles.buttonContent}
              >
                العودة لتسجيل الدخول
              </Button>

              <Button
                mode="text"
                onPress={handleResend}
                loading={isLoading}
                textColor={colors.indigo[400]}
                style={styles.resendButton}
              >
                إعادة الإرسال
              </Button>
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={globalStyles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <View style={styles.header}>
          <IconButton
            icon="arrow-left"
            size={24}
            iconColor={colors.zinc[300]}
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          />
        </View>

        <View style={styles.content}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>نسيت كلمة المرور؟</Text>
            <Text style={styles.subtitle}>
              لا تقلق! أدخل بريدك الإلكتروني وسنرسل لك رابط إعادة تعيين كلمة المرور.
            </Text>
          </View>

          <View style={styles.form}>
            <Controller
              name="email"
              control={control}
              render={({ field: { onChange, onBlur, value } }) => (
                <>
                  <TextInput
                    label="البريد الإلكتروني"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    mode="outlined"
                    style={styles.input}
                    error={!!errors.email}
                    right={<TextInput.Icon icon="email" />}
                  />
                  <HelperText type="error" visible={!!errors.email}>
                    {errors.email?.message}
                  </HelperText>
                </>
              )}
            />

            <Button
              mode="contained"
              onPress={handleSubmit(onSubmit)}
              loading={isLoading}
              disabled={isLoading}
              style={styles.submitButton}
              contentStyle={styles.buttonContent}
            >
              إرسال رابط إعادة التعيين
            </Button>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: spacing.md,
    marginBottom: spacing.xl,
  },
  backButton: {
    margin: 0,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  titleContainer: {
    marginBottom: spacing.xxl,
  },
  title: {
    fontSize: typography.fontSizes['3xl'],
    fontWeight: typography.fontWeights.bold,
    color: colors.zinc[50],
    marginBottom: spacing.md,
  },
  subtitle: {
    fontSize: typography.fontSizes.lg,
    color: colors.zinc[400],
    lineHeight: 28,
  },
  form: {
    marginBottom: spacing.xl,
  },
  input: {
    marginBottom: spacing.xs,
    backgroundColor: colors.zinc[800],
  },
  submitButton: {
    borderRadius: 12,
    marginTop: spacing.lg,
  },
  buttonContent: {
    height: 56,
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  iconContainer: {
    marginBottom: spacing.xl,
  },
  successTitle: {
    fontSize: typography.fontSizes['3xl'],
    fontWeight: typography.fontWeights.bold,
    color: colors.zinc[50],
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  successMessage: {
    fontSize: typography.fontSizes.lg,
    color: colors.zinc[400],
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: spacing.xxl,
  },
  actionButtons: {
    width: '100%',
  },
  button: {
    borderRadius: 12,
    marginBottom: spacing.md,
  },
  resendButton: {
    alignSelf: 'center',
  },
});