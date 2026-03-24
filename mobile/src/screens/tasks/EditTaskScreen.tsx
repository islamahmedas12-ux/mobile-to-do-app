import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import {
  TextInput,
  Button,
  IconButton,
  HelperText,
  Menu,
  Chip,
  Card,
} from 'react-native-paper';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRoute, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import DateTimePicker from '@react-native-community/datetimepicker';

import { useTaskStore } from '../../store/useTaskStore';
import { TaskStackParamList, TaskForm, TaskPriority } from '../../types';
import { colors, spacing, typography } from '../../styles/theme';
import { globalStyles } from '../../styles/global';
import { LoadingSpinner } from '../../components/LoadingSpinner';

type EditTaskRouteProp = {
  key: string;
  name: keyof TaskStackParamList;
  params: { taskId: string };
};

type EditTaskNavigationProp = StackNavigationProp<TaskStackParamList, 'EditTask'>;

const taskSchema = z.object({
  title: z
    .string()
    .min(1, 'عنوان المهمة مطلوب')
    .max(200, 'العنوان طويل جداً'),
  description: z
    .string()
    .max(1000, 'الوصف طويل جداً')
    .optional(),
  priority: z.nativeEnum(TaskPriority),
  categoryId: z
    .string()
    .min(1, 'التصنيف مطلوب'),
  dueDate: z
    .date()
    .optional(),
});

type EditTaskForm = z.infer<typeof taskSchema>;

export function EditTaskScreen() {
  const route = useRoute<EditTaskRouteProp>();
  const navigation = useNavigation<EditTaskNavigationProp>();
  const { taskId } = route.params;

  const {
    currentTask,
    categories,
    updateTask,
    fetchTask,
    fetchCategories,
    isLoading,
  } = useTaskStore();

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showPriorityMenu, setShowPriorityMenu] = useState(false);
  const [showCategoryMenu, setShowCategoryMenu] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
    reset,
  } = useForm<EditTaskForm>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      priority: TaskPriority.MEDIUM,
      categoryId: '',
      dueDate: undefined,
    },
  });

  const watchedDueDate = watch('dueDate');
  const watchedPriority = watch('priority');
  const watchedCategoryId = watch('categoryId');

  useEffect(() => {
    Promise.all([fetchTask(taskId), fetchCategories()]);
  }, [taskId]);

  useEffect(() => {
    if (currentTask) {
      reset({
        title: currentTask.title,
        description: currentTask.description || '',
        priority: currentTask.priority,
        categoryId: currentTask.categoryId,
        dueDate: currentTask.dueDate ? new Date(currentTask.dueDate) : undefined,
      });
    }
  }, [currentTask, reset]);

  const onSubmit = async (data: EditTaskForm) => {
    if (!currentTask) return;

    try {
      await updateTask(currentTask.id, {
        ...data,
        dueDate: data.dueDate?.toISOString(),
      });
      navigation.goBack();
      Alert.alert('نجح', 'تم تحديث المهمة بنجاح');
    } catch (error: any) {
      Alert.alert(
        'خطأ',
        error.response?.data?.message || 'فشل في تحديث المهمة'
      );
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setValue('dueDate', selectedDate);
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

  if (isLoading || !currentTask) {
    return <LoadingSpinner message="جاري تحميل المهمة..." />;
  }

  const selectedCategory = categories.find(c => c.id === watchedCategoryId);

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
          <Text style={styles.headerTitle}>تعديل المهمة</Text>
          <View style={{ width: 48 }} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <Card style={styles.formCard}>
            <View style={styles.form}>
              {/* Title */}
              <Controller
                name="title"
                control={control}
                render={({ field: { onChange, onBlur, value } }) => (
                  <>
                    <TextInput
                      label="عنوان المهمة *"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      mode="outlined"
                      style={styles.input}
                      error={!!errors.title}
                      multiline
                      numberOfLines={2}
                    />
                    <HelperText type="error" visible={!!errors.title}>
                      {errors.title?.message}
                    </HelperText>
                  </>
                )}
              />

              {/* Description */}
              <Controller
                name="description"
                control={control}
                render={({ field: { onChange, onBlur, value } }) => (
                  <>
                    <TextInput
                      label="الوصف (اختياري)"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      mode="outlined"
                      style={styles.input}
                      error={!!errors.description}
                      multiline
                      numberOfLines={4}
                    />
                    <HelperText type="error" visible={!!errors.description}>
                      {errors.description?.message}
                    </HelperText>
                  </>
                )}
              />

              {/* Category */}
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>التصنيف *</Text>
                <Menu
                  visible={showCategoryMenu}
                  onDismiss={() => setShowCategoryMenu(false)}
                  anchor={
                    <Button
                      mode="outlined"
                      onPress={() => setShowCategoryMenu(true)}
                      style={[
                        styles.menuButton,
                        !!errors.categoryId && styles.errorButton,
                      ]}
                      contentStyle={styles.menuButtonContent}
                      labelStyle={styles.menuButtonLabel}
                      icon="chevron-down"
                    >
                      {selectedCategory?.name || 'اختر التصنيف'}
                    </Button>
                  }
                  contentStyle={styles.menuContent}
                >
                  {categories.map(category => (
                    <Menu.Item
                      key={category.id}
                      onPress={() => {
                        setValue('categoryId', category.id);
                        setShowCategoryMenu(false);
                      }}
                      title={category.name}
                      titleStyle={styles.menuItemTitle}
                    />
                  ))}
                </Menu>
                <HelperText type="error" visible={!!errors.categoryId}>
                  {errors.categoryId?.message}
                </HelperText>
              </View>

              {/* Priority */}
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>الأولوية</Text>
                <Menu
                  visible={showPriorityMenu}
                  onDismiss={() => setShowPriorityMenu(false)}
                  anchor={
                    <Button
                      mode="outlined"
                      onPress={() => setShowPriorityMenu(true)}
                      style={styles.menuButton}
                      contentStyle={styles.menuButtonContent}
                      labelStyle={styles.menuButtonLabel}
                      icon="chevron-down"
                    >
                      <Chip
                        style={[
                          styles.priorityChip,
                          { borderColor: getPriorityColor(watchedPriority) },
                        ]}
                        textStyle={[
                          styles.priorityText,
                          { color: getPriorityColor(watchedPriority) },
                        ]}
                        compact
                      >
                        {getPriorityLabel(watchedPriority)}
                      </Chip>
                    </Button>
                  }
                  contentStyle={styles.menuContent}
                >
                  {Object.values(TaskPriority).map(priority => (
                    <Menu.Item
                      key={priority}
                      onPress={() => {
                        setValue('priority', priority);
                        setShowPriorityMenu(false);
                      }}
                      title={getPriorityLabel(priority)}
                      titleStyle={[
                        styles.menuItemTitle,
                        { color: getPriorityColor(priority) },
                      ]}
                    />
                  ))}
                </Menu>
              </View>

              {/* Due Date */}
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>تاريخ الاستحقاق (اختياري)</Text>
                <Button
                  mode="outlined"
                  onPress={() => setShowDatePicker(true)}
                  style={styles.menuButton}
                  contentStyle={styles.menuButtonContent}
                  labelStyle={styles.menuButtonLabel}
                  icon="calendar"
                >
                  {watchedDueDate
                    ? watchedDueDate.toLocaleDateString('ar-SA')
                    : 'اختر التاريخ'
                  }
                </Button>
                {watchedDueDate && (
                  <Button
                    mode="text"
                    onPress={() => setValue('dueDate', undefined)}
                    textColor={colors.zinc[400]}
                    compact
                  >
                    إزالة التاريخ
                  </Button>
                )}
              </View>

              {showDatePicker && (
                <DateTimePicker
                  value={watchedDueDate || new Date()}
                  mode="date"
                  display="default"
                  onChange={handleDateChange}
                  minimumDate={new Date()}
                />
              )}
            </View>
          </Card>

          <View style={styles.bottomSpacer} />
        </ScrollView>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            style={styles.cancelButton}
            textColor={colors.zinc[300]}
          >
            إلغاء
          </Button>
          <Button
            mode="contained"
            onPress={handleSubmit(onSubmit)}
            loading={isLoading || isSubmitting}
            disabled={isLoading || isSubmitting}
            style={styles.saveButton}
          >
            حفظ التغييرات
          </Button>
        </View>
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
  formCard: {
    margin: spacing.lg,
    backgroundColor: colors.zinc[800],
  },
  form: {
    padding: spacing.lg,
  },
  input: {
    marginBottom: spacing.xs,
    backgroundColor: colors.zinc[750],
  },
  fieldContainer: {
    marginBottom: spacing.lg,
  },
  fieldLabel: {
    fontSize: typography.fontSizes.base,
    fontWeight: typography.fontWeights.medium,
    color: colors.zinc[200],
    marginBottom: spacing.sm,
  },
  menuButton: {
    borderColor: colors.zinc[600],
    backgroundColor: colors.zinc[750],
  },
  errorButton: {
    borderColor: colors.error,
  },
  menuButtonContent: {
    justifyContent: 'flex-start',
    height: 48,
  },
  menuButtonLabel: {
    color: colors.zinc[200],
    textAlign: 'left',
  },
  menuContent: {
    backgroundColor: colors.zinc[700],
  },
  menuItemTitle: {
    color: colors.zinc[200],
  },
  priorityChip: {
    backgroundColor: 'transparent',
    height: 24,
  },
  priorityText: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.medium,
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.zinc[700],
  },
  cancelButton: {
    flex: 1,
    borderColor: colors.zinc[600],
  },
  saveButton: {
    flex: 2,
  },
  bottomSpacer: {
    height: spacing.xl,
  },
});