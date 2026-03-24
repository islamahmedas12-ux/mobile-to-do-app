import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import {
  IconButton,
  Chip,
  Card,
  FAB,
  Divider,
} from 'react-native-paper';
import { useRoute, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

import { useTaskStore } from '../../store/useTaskStore';
import { TaskStackParamList, TaskPriority } from '../../types';
import { colors, spacing, typography } from '../../styles/theme';
import { globalStyles } from '../../styles/global';
import { LoadingSpinner } from '../../components/LoadingSpinner';

type TaskDetailRouteProp = {
  key: string;
  name: keyof TaskStackParamList;
  params: { taskId: string };
};

type TaskDetailNavigationProp = StackNavigationProp<TaskStackParamList, 'TaskDetail'>;

export function TaskDetailScreen() {
  const route = useRoute<TaskDetailRouteProp>();
  const navigation = useNavigation<TaskDetailNavigationProp>();
  const { taskId } = route.params;

  const { currentTask, isLoading, fetchTask, toggleTaskComplete } = useTaskStore();

  useEffect(() => {
    if (taskId) {
      fetchTask(taskId);
    }
  }, [taskId, fetchTask]);

  const handleToggleComplete = async () => {
    if (currentTask) {
      await toggleTaskComplete(currentTask.id);
    }
  };

  const handleEdit = () => {
    navigation.navigate('EditTask', { taskId });
  };

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case TaskPriority.URGENT:
        return '#dc2626';
      case TaskPriority.HIGH:
        return '#ea580c';
      case TaskPriority.MEDIUM:
        return '#ca8a04';
      case TaskPriority.LOW:
        return colors.indigo[400];
      default:
        return colors.zinc[500];
    }
  };

  const getPriorityLabel = (priority: TaskPriority) => {
    switch (priority) {
      case TaskPriority.URGENT:
        return 'عاجل';
      case TaskPriority.HIGH:
        return 'مرتفع';
      case TaskPriority.MEDIUM:
        return 'متوسط';
      case TaskPriority.LOW:
        return 'منخفض';
      default:
        return '';
    }
  };

  if (isLoading || !currentTask) {
    return <LoadingSpinner message="جاري تحميل المهمة..." />;
  }

  const isOverdue = currentTask.dueDate && new Date(currentTask.dueDate) < new Date() && !currentTask.completed;

  return (
    <SafeAreaView style={globalStyles.container}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <IconButton
            icon="arrow-left"
            size={24}
            iconColor={colors.zinc[300]}
            onPress={() => navigation.goBack()}
          />
          <Text style={styles.headerTitle}>تفاصيل المهمة</Text>
          <IconButton
            icon="pencil"
            size={24}
            iconColor={colors.zinc[300]}
            onPress={handleEdit}
          />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Title and Status */}
          <Card style={[styles.card, isOverdue && styles.overdueCard]}>
            <View style={styles.titleSection}>
              <Text style={[styles.title, currentTask.completed && styles.completedTitle]}>
                {currentTask.title}
              </Text>
              <View style={styles.statusRow}>
                <Chip
                  icon={currentTask.completed ? 'check-circle' : 'clock-outline'}
                  style={[
                    styles.statusChip,
                    currentTask.completed && styles.completedChip,
                  ]}
                  textStyle={styles.statusText}
                >
                  {currentTask.completed ? 'مكتملة' : 'معلقة'}
                </Chip>
                <Chip
                  style={[
                    styles.priorityChip,
                    { borderColor: getPriorityColor(currentTask.priority) },
                  ]}
                  textStyle={[
                    styles.priorityText,
                    { color: getPriorityColor(currentTask.priority) },
                  ]}
                >
                  {getPriorityLabel(currentTask.priority)}
                </Chip>
              </View>
            </View>
          </Card>

          {/* Description */}
          {currentTask.description && (
            <Card style={styles.card}>
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Icon name="text" size={20} color={colors.zinc[400]} />
                  <Text style={styles.sectionTitle}>الوصف</Text>
                </View>
                <Text style={styles.description}>{currentTask.description}</Text>
              </View>
            </Card>
          )}

          {/* Details */}
          <Card style={styles.card}>
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Icon name="information" size={20} color={colors.zinc[400]} />
                <Text style={styles.sectionTitle}>التفاصيل</Text>
              </View>

              {/* Category */}
              {currentTask.category && (
                <View style={styles.detailRow}>
                  <View style={styles.detailLabel}>
                    <Icon name="folder-outline" size={16} color={colors.zinc[500]} />
                    <Text style={styles.detailLabelText}>التصنيف</Text>
                  </View>
                  <Text style={styles.detailValue}>{currentTask.category.name}</Text>
                </View>
              )}

              {/* Due Date */}
              {currentTask.dueDate && (
                <View style={styles.detailRow}>
                  <View style={styles.detailLabel}>
                    <Icon name="calendar" size={16} color={colors.zinc[500]} />
                    <Text style={styles.detailLabelText}>تاريخ الاستحقاق</Text>
                  </View>
                  <Text style={[
                    styles.detailValue,
                    isOverdue && styles.overdueText,
                  ]}>
                    {format(new Date(currentTask.dueDate), 'PPP', { locale: ar })}
                  </Text>
                </View>
              )}

              {/* Created Date */}
              <View style={styles.detailRow}>
                <View style={styles.detailLabel}>
                  <Icon name="clock-plus-outline" size={16} color={colors.zinc[500]} />
                  <Text style={styles.detailLabelText}>تاريخ الإنشاء</Text>
                </View>
                <Text style={styles.detailValue}>
                  {format(new Date(currentTask.createdAt), 'PPP', { locale: ar })}
                </Text>
              </View>

              {/* Updated Date */}
              {currentTask.updatedAt !== currentTask.createdAt && (
                <View style={styles.detailRow}>
                  <View style={styles.detailLabel}>
                    <Icon name="update" size={16} color={colors.zinc[500]} />
                    <Text style={styles.detailLabelText}>آخر تحديث</Text>
                  </View>
                  <Text style={styles.detailValue}>
                    {format(new Date(currentTask.updatedAt), 'PPP', { locale: ar })}
                  </Text>
                </View>
              )}
            </View>
          </Card>

          {/* Subtasks */}
          {currentTask.subtasks.length > 0 && (
            <Card style={styles.card}>
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Icon name="format-list-checks" size={20} color={colors.zinc[400]} />
                  <Text style={styles.sectionTitle}>
                    المهام الفرعية ({currentTask.subtasks.filter(st => st.completed).length}/{currentTask.subtasks.length})
                  </Text>
                </View>
                {currentTask.subtasks.map((subtask) => (
                  <View key={subtask.id} style={styles.subtaskItem}>
                    <Icon
                      name={subtask.completed ? 'check-circle' : 'circle-outline'}
                      size={16}
                      color={subtask.completed ? colors.indigo[400] : colors.zinc[500]}
                    />
                    <Text style={[
                      styles.subtaskText,
                      subtask.completed && styles.completedSubtask,
                    ]}>
                      {subtask.title}
                    </Text>
                  </View>
                ))}
              </View>
            </Card>
          )}

          {/* Attachments */}
          {currentTask.attachments.length > 0 && (
            <Card style={styles.card}>
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Icon name="paperclip" size={20} color={colors.zinc[400]} />
                  <Text style={styles.sectionTitle}>
                    المرفقات ({currentTask.attachments.length})
                  </Text>
                </View>
                {currentTask.attachments.map((attachment) => (
                  <View key={attachment.id} style={styles.attachmentItem}>
                    <Icon name="file-outline" size={16} color={colors.zinc[400]} />
                    <Text style={styles.attachmentName}>{attachment.name}</Text>
                  </View>
                ))}
              </View>
            </Card>
          )}

          <View style={styles.bottomSpacer} />
        </ScrollView>

        {/* FAB */}
        <FAB
          icon={currentTask.completed ? 'reload' : 'check'}
          style={[
            globalStyles.fab,
            currentTask.completed && styles.completedFab,
          ]}
          onPress={handleToggleComplete}
          label={currentTask.completed ? 'إلغاء الإكمال' : 'اكتمل'}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  headerTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.semibold,
    color: colors.zinc[100],
  },
  content: {
    flex: 1,
  },
  card: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.zinc[800],
  },
  overdueCard: {
    borderLeftWidth: 4,
    borderLeftColor: colors.error,
  },
  titleSection: {
    padding: spacing.lg,
  },
  title: {
    fontSize: typography.fontSizes['2xl'],
    fontWeight: typography.fontWeights.bold,
    color: colors.zinc[50],
    marginBottom: spacing.md,
    lineHeight: 32,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
    color: colors.zinc[500],
  },
  statusRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statusChip: {
    backgroundColor: colors.zinc[700],
    borderColor: colors.zinc[600],
  },
  completedChip: {
    backgroundColor: colors.indigo[900],
    borderColor: colors.indigo[600],
  },
  statusText: {
    color: colors.zinc[200],
    fontSize: typography.fontSizes.sm,
  },
  priorityChip: {
    backgroundColor: 'transparent',
  },
  priorityText: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.medium,
  },
  section: {
    padding: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.semibold,
    color: colors.zinc[200],
    marginLeft: spacing.sm,
  },
  description: {
    fontSize: typography.fontSizes.base,
    color: colors.zinc[300],
    lineHeight: 24,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  detailLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailLabelText: {
    fontSize: typography.fontSizes.sm,
    color: colors.zinc[500],
    marginLeft: spacing.xs,
  },
  detailValue: {
    fontSize: typography.fontSizes.sm,
    color: colors.zinc[300],
    flex: 1,
    textAlign: 'right',
  },
  overdueText: {
    color: colors.error,
    fontWeight: typography.fontWeights.medium,
  },
  subtaskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  subtaskText: {
    fontSize: typography.fontSizes.sm,
    color: colors.zinc[300],
    marginLeft: spacing.sm,
    flex: 1,
  },
  completedSubtask: {
    textDecorationLine: 'line-through',
    color: colors.zinc[500],
  },
  attachmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  attachmentName: {
    fontSize: typography.fontSizes.sm,
    color: colors.zinc[300],
    marginLeft: spacing.sm,
  },
  completedFab: {
    backgroundColor: colors.zinc[600],
  },
  bottomSpacer: {
    height: 100,
  },
});