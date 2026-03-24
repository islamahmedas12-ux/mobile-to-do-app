import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import {
  Button,
  RadioButton,
  Chip,
  Divider,
  IconButton,
} from 'react-native-paper';

import { TaskFilter, Category, TaskPriority } from '../types';
import { colors, spacing, typography } from '../styles/theme';

interface FilterModalProps {
  filter: TaskFilter;
  categories: Category[];
  onFilterChange: (filter: Partial<TaskFilter>) => void;
  onClose: () => void;
}

export function FilterModal({
  filter,
  categories,
  onFilterChange,
  onClose,
}: FilterModalProps) {
  const [tempFilter, setTempFilter] = useState<TaskFilter>({ ...filter });

  const handleApply = () => {
    onFilterChange(tempFilter);
    onClose();
  };

  const handleReset = () => {
    const resetFilter: TaskFilter = {
      search: '',
      categoryId: null,
      priority: null,
      completed: null,
      sortBy: 'createdAt',
      sortOrder: 'desc',
    };
    setTempFilter(resetFilter);
    onFilterChange(resetFilter);
  };

  const updateFilter = (update: Partial<TaskFilter>) => {
    setTempFilter(prev => ({ ...prev, ...update }));
  };

  const priorityOptions = [
    { value: TaskPriority.URGENT, label: 'عاجل' },
    { value: TaskPriority.HIGH, label: 'مرتفع' },
    { value: TaskPriority.MEDIUM, label: 'متوسط' },
    { value: TaskPriority.LOW, label: 'منخفض' },
  ];

  const sortOptions = [
    { value: 'createdAt', label: 'تاريخ الإنشاء' },
    { value: 'dueDate', label: 'تاريخ الاستحقاق' },
    { value: 'priority', label: 'الأولوية' },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>تصفية المهام</Text>
        <IconButton
          icon="close"
          size={24}
          iconColor={colors.zinc[300]}
          onPress={onClose}
        />
      </View>

      <Divider style={styles.divider} />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>التصنيف</Text>
          <View style={styles.chipContainer}>
            <Chip
              mode={tempFilter.categoryId === null ? 'flat' : 'outlined'}
              selected={tempFilter.categoryId === null}
              onPress={() => updateFilter({ categoryId: null })}
              style={styles.chip}
              textStyle={styles.chipText}
            >
              الكل
            </Chip>
            {categories.map(category => (
              <Chip
                key={category.id}
                mode={tempFilter.categoryId === category.id ? 'flat' : 'outlined'}
                selected={tempFilter.categoryId === category.id}
                onPress={() => updateFilter({ categoryId: category.id })}
                style={styles.chip}
                textStyle={styles.chipText}
              >
                {category.name}
              </Chip>
            ))}
          </View>
        </View>

        <Divider style={styles.divider} />

        {/* Priority */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الأولوية</Text>
          <View style={styles.chipContainer}>
            <Chip
              mode={tempFilter.priority === null ? 'flat' : 'outlined'}
              selected={tempFilter.priority === null}
              onPress={() => updateFilter({ priority: null })}
              style={styles.chip}
              textStyle={styles.chipText}
            >
              الكل
            </Chip>
            {priorityOptions.map(option => (
              <Chip
                key={option.value}
                mode={tempFilter.priority === option.value ? 'flat' : 'outlined'}
                selected={tempFilter.priority === option.value}
                onPress={() => updateFilter({ priority: option.value })}
                style={styles.chip}
                textStyle={styles.chipText}
              >
                {option.label}
              </Chip>
            ))}
          </View>
        </View>

        <Divider style={styles.divider} />

        {/* Completion Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>حالة الإكمال</Text>
          <View style={styles.radioGroup}>
            <View style={styles.radioItem}>
              <RadioButton
                value="all"
                status={tempFilter.completed === null ? 'checked' : 'unchecked'}
                onPress={() => updateFilter({ completed: null })}
                color={colors.indigo[500]}
              />
              <Text style={styles.radioLabel}>الكل</Text>
            </View>
            <View style={styles.radioItem}>
              <RadioButton
                value="pending"
                status={tempFilter.completed === false ? 'checked' : 'unchecked'}
                onPress={() => updateFilter({ completed: false })}
                color={colors.indigo[500]}
              />
              <Text style={styles.radioLabel}>معلقة</Text>
            </View>
            <View style={styles.radioItem}>
              <RadioButton
                value="completed"
                status={tempFilter.completed === true ? 'checked' : 'unchecked'}
                onPress={() => updateFilter({ completed: true })}
                color={colors.indigo[500]}
              />
              <Text style={styles.radioLabel}>مكتملة</Text>
            </View>
          </View>
        </View>

        <Divider style={styles.divider} />

        {/* Sort By */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ترتيب حسب</Text>
          <View style={styles.radioGroup}>
            {sortOptions.map(option => (
              <View key={option.value} style={styles.radioItem}>
                <RadioButton
                  value={option.value}
                  status={tempFilter.sortBy === option.value ? 'checked' : 'unchecked'}
                  onPress={() => updateFilter({ sortBy: option.value as any })}
                  color={colors.indigo[500]}
                />
                <Text style={styles.radioLabel}>{option.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Sort Order */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ترتيب</Text>
          <View style={styles.chipContainer}>
            <Chip
              mode={tempFilter.sortOrder === 'desc' ? 'flat' : 'outlined'}
              selected={tempFilter.sortOrder === 'desc'}
              onPress={() => updateFilter({ sortOrder: 'desc' })}
              style={styles.chip}
              textStyle={styles.chipText}
            >
              تنازلي
            </Chip>
            <Chip
              mode={tempFilter.sortOrder === 'asc' ? 'flat' : 'outlined'}
              selected={tempFilter.sortOrder === 'asc'}
              onPress={() => updateFilter({ sortOrder: 'asc' })}
              style={styles.chip}
              textStyle={styles.chipText}
            >
              تصاعدي
            </Chip>
          </View>
        </View>
      </ScrollView>

      {/* Actions */}
      <View style={styles.actions}>
        <Button
          mode="outlined"
          onPress={handleReset}
          style={styles.resetButton}
          textColor={colors.zinc[300]}
        >
          إعادة تعيين
        </Button>
        <Button
          mode="contained"
          onPress={handleApply}
          style={styles.applyButton}
        >
          تطبيق
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: spacing.md,
  },
  title: {
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.bold,
    color: colors.zinc[50],
  },
  divider: {
    backgroundColor: colors.zinc[700],
    marginVertical: spacing.md,
  },
  content: {
    maxHeight: 400,
  },
  section: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.medium,
    color: colors.zinc[200],
    marginBottom: spacing.sm,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    marginBottom: spacing.xs,
    backgroundColor: colors.zinc[700],
    borderColor: colors.zinc[600],
  },
  chipText: {
    color: colors.zinc[200],
    fontSize: typography.fontSizes.sm,
  },
  radioGroup: {
    gap: spacing.sm,
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioLabel: {
    fontSize: typography.fontSizes.base,
    color: colors.zinc[200],
    marginLeft: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  resetButton: {
    flex: 1,
    borderColor: colors.zinc[600],
  },
  applyButton: {
    flex: 1,
  },
});