import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, IconButton, Chip, Checkbox } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { formatDistanceToNow } from 'date-fns';
import { ar } from 'date-fns/locale';

import { Task, TaskPriority } from '../types';
import { colors, spacing, typography, borderRadius } from '../styles/theme';

interface TaskItemProps {
  task: Task;
  onPress: () => void;
  onToggleComplete: () => void;
}

export function TaskItem({ task, onPress, onToggleComplete }: TaskItemProps) {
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

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !task.completed;
  const isDueSoon = task.dueDate &&
    new Date(task.dueDate).getTime() - new Date().getTime() < 24 * 60 * 60 * 1000 &&
    !task.completed;

  const completedSubtasks = task.subtasks.filter(st => st.completed).length;
  const totalSubtasks = task.subtasks.length;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={[
        styles.card,
        task.completed && styles.completedCard,
        isOverdue && styles.overdueCard,
      ]}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.titleContainer}>
              <Checkbox
                status={task.completed ? 'checked' : 'unchecked'}
                onPress={onToggleComplete}
                color={colors.indigo[500]}
              />
              <Text
                style={[
                  styles.title,
                  task.completed && styles.completedTitle,
                ]}
                numberOfLines={2}
              >
                {task.title}
              </Text>
            </View>

            <Chip
              mode="outlined"
              compact
              style={[
                styles.priorityChip,
                { borderColor: getPriorityColor(task.priority) },
              ]}
              textStyle={[
                styles.priorityText,
                { color: getPriorityColor(task.priority) },
              ]}
            >
              {getPriorityLabel(task.priority)}
            </Chip>
          </View>

          {/* Description */}
          {task.description && (
            <Text
              style={[
                styles.description,
                task.completed && styles.completedText,
              ]}
              numberOfLines={2}
            >
              {task.description}
            </Text>
          )}

          {/* Metadata */}
          <View style={styles.metadata}>
            <View style={styles.metadataRow}>
              {/* Category */}
              {task.category && (
                <View style={styles.categoryContainer}>
                  <Icon
                    name="folder-outline"
                    size={14}
                    color={colors.zinc[500]}
                  />
                  <Text style={styles.categoryText}>{task.category.name}</Text>
                </View>
              )}

              {/* Due Date */}
              {task.dueDate && (
                <View style={styles.dueDateContainer}>
                  <Icon
                    name="clock-outline"
                    size={14}
                    color={isOverdue ? colors.error : isDueSoon ? '#f59e0b' : colors.zinc[500]}
                  />
                  <Text
                    style={[
                      styles.dueDateText,
                      isOverdue && styles.overdueText,
                      isDueSoon && styles.dueSoonText,
                    ]}
                  >
                    {formatDistanceToNow(new Date(task.dueDate), {
                      addSuffix: true,
                      locale: ar,
                    })}
                  </Text>
                </View>
              )}
            </View>

            {/* Subtasks Progress */}
            {totalSubtasks > 0 && (
              <View style={styles.subtasksContainer}>
                <Icon
                  name="format-list-checks"
                  size={14}
                  color={colors.zinc[500]}
                />
                <Text style={styles.subtasksText}>
                  {completedSubtasks}/{totalSubtasks} مهام فرعية
                </Text>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${(completedSubtasks / totalSubtasks) * 100}%` },
                    ]}
                  />
                </View>
              </View>
            )}

            {/* Attachments */}
            {task.attachments.length > 0 && (
              <View style={styles.attachmentContainer}>
                <Icon
                  name="paperclip"
                  size={14}
                  color={colors.zinc[500]}
                />
                <Text style={styles.attachmentText}>
                  {task.attachments.length} مرفق
                </Text>
              </View>
            )}
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing.lg,
    marginVertical: spacing.xs,
    backgroundColor: colors.zinc[800],
  },
  completedCard: {
    opacity: 0.7,
    backgroundColor: colors.zinc[850],
  },
  overdueCard: {
    borderLeftWidth: 4,
    borderLeftColor: colors.error,
  },
  content: {
    padding: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  titleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginRight: spacing.sm,
  },
  title: {
    flex: 1,
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.medium,
    color: colors.zinc[100],
    marginLeft: spacing.sm,
    lineHeight: 22,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
    color: colors.zinc[500],
  },
  priorityChip: {
    height: 24,
    backgroundColor: 'transparent',
  },
  priorityText: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.medium,
  },
  description: {
    fontSize: typography.fontSizes.sm,
    color: colors.zinc[400],
    lineHeight: 20,
    marginBottom: spacing.sm,
    marginLeft: 40, // Align with title after checkbox
  },
  completedText: {
    color: colors.zinc[600],
  },
  metadata: {
    marginLeft: 40, // Align with title after checkbox
  },
  metadataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: spacing.xs,
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  categoryText: {
    fontSize: typography.fontSizes.xs,
    color: colors.zinc[500],
    marginLeft: spacing.xs,
  },
  dueDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dueDateText: {
    fontSize: typography.fontSizes.xs,
    color: colors.zinc[500],
    marginLeft: spacing.xs,
  },
  overdueText: {
    color: colors.error,
    fontWeight: typography.fontWeights.medium,
  },
  dueSoonText: {
    color: '#f59e0b',
    fontWeight: typography.fontWeights.medium,
  },
  subtasksContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  subtasksText: {
    fontSize: typography.fontSizes.xs,
    color: colors.zinc[500],
    marginLeft: spacing.xs,
    marginRight: spacing.sm,
  },
  progressBar: {
    flex: 1,
    height: 2,
    backgroundColor: colors.zinc[700],
    borderRadius: 1,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.indigo[500],
    borderRadius: 1,
  },
  attachmentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  attachmentText: {
    fontSize: typography.fontSizes.xs,
    color: colors.zinc[500],
    marginLeft: spacing.xs,
  },
});