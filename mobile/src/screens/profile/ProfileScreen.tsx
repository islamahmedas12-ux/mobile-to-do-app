import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import {
  Card,
  Avatar,
  List,
  Switch,
  Button,
  Divider,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { useAuthStore } from '../../store/useAuthStore';
import { useAppStore } from '../../store/useAppStore';
import { colors, spacing, typography } from '../../styles/theme';
import { globalStyles } from '../../styles/global';

export function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const { notifications, toggleNotifications, theme, setTheme } = useAppStore();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      'تسجيل الخروج',
      'هل أنت متأكد من أنك تريد تسجيل الخروج؟',
      [
        {
          text: 'إلغاء',
          style: 'cancel',
        },
        {
          text: 'تسجيل الخروج',
          style: 'destructive',
          onPress: async () => {
            setIsLoggingOut(true);
            try {
              await logout();
            } catch (error) {
              console.error('Logout error:', error);
            } finally {
              setIsLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <SafeAreaView style={globalStyles.container}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>الملف الشخصي</Text>
        </View>

        {/* User Info */}
        <Card style={styles.userCard}>
          <View style={styles.userInfo}>
            <Avatar.Text
              size={64}
              label={getInitials(user?.name || 'مستخدم')}
              style={styles.avatar}
              labelStyle={styles.avatarText}
            />
            <View style={styles.userDetails}>
              <Text style={styles.userName}>{user?.name}</Text>
              <Text style={styles.userEmail}>{user?.email}</Text>
            </View>
          </View>
        </Card>

        {/* Settings */}
        <Card style={styles.settingsCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>الإعدادات</Text>
          </View>

          <List.Item
            title="التنبيهات"
            description="تلقي إشعارات للمهام المهمة"
            left={(props) => (
              <List.Icon
                {...props}
                icon="bell-outline"
                color={colors.zinc[400]}
              />
            )}
            right={() => (
              <Switch
                value={notifications}
                onValueChange={toggleNotifications}
                color={colors.indigo[500]}
              />
            )}
            titleStyle={styles.listTitle}
            descriptionStyle={styles.listDescription}
          />

          <Divider style={styles.listDivider} />

          <List.Item
            title="المظهر"
            description={theme === 'dark' ? 'وضع داكن' : 'وضع فاتح'}
            left={(props) => (
              <List.Icon
                {...props}
                icon="theme-light-dark"
                color={colors.zinc[400]}
              />
            )}
            right={() => (
              <Switch
                value={theme === 'dark'}
                onValueChange={(value) => setTheme(value ? 'dark' : 'light')}
                color={colors.indigo[500]}
              />
            )}
            titleStyle={styles.listTitle}
            descriptionStyle={styles.listDescription}
          />

          <Divider style={styles.listDivider} />

          <List.Item
            title="اللغة"
            description="العربية"
            left={(props) => (
              <List.Icon
                {...props}
                icon="translate"
                color={colors.zinc[400]}
              />
            )}
            right={(props) => (
              <List.Icon
                {...props}
                icon="chevron-right"
                color={colors.zinc[500]}
              />
            )}
            titleStyle={styles.listTitle}
            descriptionStyle={styles.listDescription}
            onPress={() => {
              // TODO: Language selection
            }}
          />
        </Card>

        {/* Account */}
        <Card style={styles.settingsCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>الحساب</Text>
          </View>

          <List.Item
            title="تعديل الملف الشخصي"
            left={(props) => (
              <List.Icon
                {...props}
                icon="account-edit-outline"
                color={colors.zinc[400]}
              />
            )}
            right={(props) => (
              <List.Icon
                {...props}
                icon="chevron-right"
                color={colors.zinc[500]}
              />
            )}
            titleStyle={styles.listTitle}
            onPress={() => {
              // TODO: Navigate to edit profile
            }}
          />

          <Divider style={styles.listDivider} />

          <List.Item
            title="تغيير كلمة المرور"
            left={(props) => (
              <List.Icon
                {...props}
                icon="lock-outline"
                color={colors.zinc[400]}
              />
            )}
            right={(props) => (
              <List.Icon
                {...props}
                icon="chevron-right"
                color={colors.zinc[500]}
              />
            )}
            titleStyle={styles.listTitle}
            onPress={() => {
              // TODO: Navigate to change password
            }}
          />

          <Divider style={styles.listDivider} />

          <List.Item
            title="النسخ الاحتياطي والمزامنة"
            left={(props) => (
              <List.Icon
                {...props}
                icon="cloud-sync-outline"
                color={colors.zinc[400]}
              />
            )}
            right={(props) => (
              <List.Icon
                {...props}
                icon="chevron-right"
                color={colors.zinc[500]}
              />
            )}
            titleStyle={styles.listTitle}
            onPress={() => {
              // TODO: Backup and sync settings
            }}
          />
        </Card>

        {/* About */}
        <Card style={styles.settingsCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>حول التطبيق</Text>
          </View>

          <List.Item
            title="مساعدة ودعم"
            left={(props) => (
              <List.Icon
                {...props}
                icon="help-circle-outline"
                color={colors.zinc[400]}
              />
            )}
            right={(props) => (
              <List.Icon
                {...props}
                icon="chevron-right"
                color={colors.zinc[500]}
              />
            )}
            titleStyle={styles.listTitle}
            onPress={() => {
              // TODO: Help and support
            }}
          />

          <Divider style={styles.listDivider} />

          <List.Item
            title="الشروط والأحكام"
            left={(props) => (
              <List.Icon
                {...props}
                icon="file-document-outline"
                color={colors.zinc[400]}
              />
            )}
            right={(props) => (
              <List.Icon
                {...props}
                icon="chevron-right"
                color={colors.zinc[500]}
              />
            )}
            titleStyle={styles.listTitle}
            onPress={() => {
              // TODO: Terms and conditions
            }}
          />

          <Divider style={styles.listDivider} />

          <List.Item
            title="إصدار التطبيق"
            description="1.0.0"
            left={(props) => (
              <List.Icon
                {...props}
                icon="information-outline"
                color={colors.zinc[400]}
              />
            )}
            titleStyle={styles.listTitle}
            descriptionStyle={styles.listDescription}
          />
        </Card>

        {/* Logout */}
        <View style={styles.logoutContainer}>
          <Button
            mode="outlined"
            onPress={handleLogout}
            loading={isLoggingOut}
            disabled={isLoggingOut}
            style={styles.logoutButton}
            textColor={colors.error}
            icon="logout"
          >
            تسجيل الخروج
          </Button>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  title: {
    fontSize: typography.fontSizes['2xl'],
    fontWeight: typography.fontWeights.bold,
    color: colors.zinc[50],
  },
  userCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    backgroundColor: colors.zinc[800],
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
  },
  avatar: {
    backgroundColor: colors.indigo[500],
    marginRight: spacing.md,
  },
  avatarText: {
    color: colors.zinc[50],
    fontWeight: typography.fontWeights.bold,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.bold,
    color: colors.zinc[50],
  },
  userEmail: {
    fontSize: typography.fontSizes.base,
    color: colors.zinc[400],
    marginTop: spacing.xs,
  },
  settingsCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    backgroundColor: colors.zinc[800],
  },
  sectionHeader: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  sectionTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.semibold,
    color: colors.zinc[200],
  },
  listTitle: {
    color: colors.zinc[100],
    fontSize: typography.fontSizes.base,
  },
  listDescription: {
    color: colors.zinc[400],
    fontSize: typography.fontSizes.sm,
  },
  listDivider: {
    backgroundColor: colors.zinc[700],
    marginLeft: 56, // Account for icon space
  },
  logoutContainer: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.lg,
  },
  logoutButton: {
    borderColor: colors.error,
  },
  bottomSpacer: {
    height: spacing.xxl,
  },
});