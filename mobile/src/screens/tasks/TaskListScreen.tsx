import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  SafeAreaView,
} from 'react-native';
import {
  FAB,
  SearchBar,
  Card,
  IconButton,
  Chip,
  Portal,
  Modal,
} from 'react-native-paper';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { useTaskStore } from '../../store/useTaskStore';
import { useAuthStore } from '../../store/useAuthStore';
import { TaskStackParamList, Task, TaskPriority } from '../../types';
import { colors, spacing, typography } from '../../styles/theme';
import { globalStyles } from '../../styles/global';
import { TaskItem } from '../../components/TaskItem';
import { FilterModal } from '../../components/FilterModal';
import { EmptyState } from '../../components/EmptyState';
import { LoadingSpinner } from '../../components/LoadingSpinner';

type TaskListScreenNavigationProp = StackNavigationProp<TaskStackParamList, 'TaskList'>;

export function TaskListScreen() {
  const navigation = useNavigation<TaskListScreenNavigationProp>();
  const { user } = useAuthStore();
  const {
    tasks,
    categories,
    isLoading,
    error,
    filter,
    fetchTasks,
    fetchCategories,
    toggleTaskComplete,
    setFilter,
  } = useTaskStore();

  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState(filter.search);
  const [showFilterModal, setShowFilterModal] = useState(false);

  // Focus effect to refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      await Promise.all([fetchTasks(), fetchCategories()]);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setFilter({ search: query });
  }, [setFilter]);

  const handleTaskPress = (task: Task) => {
    navigation.navigate('TaskDetail', { taskId: task.id });
  };

  const handleAddTask = () => {
    navigation.navigate('AddTask', {});
  };

  const handleToggleComplete = async (taskId: string) => {
    try {
      await toggleTaskComplete(taskId);
    } catch (error) {
      console.error('Failed to toggle task:', error);
    }
  };

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case TaskPriority.HIGH:
        return colors.error;
      case TaskPriority.MEDIUM:
        return '#f59e0b';
      case TaskPriority.LOW:
        return colors.indigo[400];
      default:
        return colors.zinc[500];
    }
  };

  const getFilteredTasks = () => {
    let filteredTasks = [...tasks];

    // Apply search filter
    if (filter.search) {
      filteredTasks = filteredTasks.filter(task =>
        task.title.toLowerCase().includes(filter.search.toLowerCase()) ||
        task.description?.toLowerCase().includes(filter.search.toLowerCase())
      );
    }

    // Apply category filter
    if (filter.categoryId) {
      filteredTasks = filteredTasks.filter(task => task.categoryId === filter.categoryId);
    }

    // Apply priority filter
    if (filter.priority) {
      filteredTasks = filteredTasks.filter(task => task.priority === filter.priority);
    }

    // Apply completion filter
    if (filter.completed !== null) {
      filteredTasks = filteredTasks.filter(task => task.completed === filter.completed);
    }

    // Apply sorting
    filteredTasks.sort((a, b) => {
      let aValue: any, bValue: any;

      switch (filter.sortBy) {
        case 'priority':
          const priorityOrder = { HIGH: 4, MEDIUM: 3, LOW: 2, URGENT: 1 };
          aValue = priorityOrder[a.priority];
          bValue = priorityOrder[b.priority];
          break;
        case 'dueDate':
          aValue = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
          bValue = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
          break;
        case 'createdAt':
        default:
          aValue = new Date(a.createdAt).getTime();
          bValue = new Date(b.createdAt).getTime();
          break;
      }

      return filter.sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
    });

    return filteredTasks;
  };

  const filteredTasks = getFilteredTasks();
  const hasActiveFilters = filter.search || filter.categoryId || filter.priority || filter.completed !== null;

  const renderTaskItem = ({ item }: { item: Task }) => (
    <TaskItem
      task={item}
      onPress={() => handleTaskPress(item)}
      onToggleComplete={() => handleToggleComplete(item.id)}
    />
  );

  if (isLoading && tasks.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <SafeAreaView style={globalStyles.container}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>مرحباً {user?.name}</Text>
            <Text style={styles.subtitle}>
              لديك {filteredTasks.filter(t => !t.completed).length} مهمة معلقة
            </Text>
          </View>
          <IconButton
            icon="filter-variant"
            size={24}
            iconColor={hasActiveFilters ? colors.indigo[400] : colors.zinc[400]}
            onPress={() => setShowFilterModal(true)}
          />
        </View>

        {/* Search Bar */}
        <SearchBar
          placeholder="البحث في المهام..."
          onChangeText={handleSearch}
          value={searchQuery}
          style={styles.searchBar}
          inputStyle={styles.searchInput}
          iconColor={colors.zinc[400]}
        />

        {/* Active Filters */}
        {hasActiveFilters && (
          <View style={styles.filtersContainer}>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={[
                filter.categoryId && { type: 'category', value: filter.categoryId },
                filter.priority && { type: 'priority', value: filter.priority },
                filter.completed !== null && {
                  type: 'completed',
                  value: filter.completed ? 'مكتملة' : 'معلقة'
                },
              ].filter(Boolean)}
              keyExtractor={(item) => `${item.type}-${item.value}`}
              renderItem={({ item }) => (
                <Chip
                  mode="outlined"
                  onClose={() => {
                    if (item.type === 'category') setFilter({ categoryId: null });
                    if (item.type === 'priority') setFilter({ priority: null });
                    if (item.type === 'completed') setFilter({ completed: null });
                  }}
                  style={styles.filterChip}
                  textStyle={styles.filterChipText}
                >
                  {item.type === 'category'
                    ? categories.find(c => c.id === item.value)?.name
                    : item.value}
                </Chip>
              )}
              contentContainerStyle={styles.filtersContent}
            />
          </View>
        )}

        {/* Task List */}
        <FlatList
          data={filteredTasks}
          keyExtractor={(item) => item.id}
          renderItem={renderTaskItem}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.indigo[500]]}
              tintColor={colors.indigo[500]}
            />
          }
          contentContainerStyle={[
            styles.listContent,
            filteredTasks.length === 0 && styles.emptyListContent,
          ]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={() => (
            <EmptyState
              title="لا توجد مهام"
              description={
                hasActiveFilters
                  ? "لا توجد مهام تطابق معايير البحث المحددة"
                  : "ابدأ بإضافة مهمة جديدة"
              }
              actionText="إضافة مهمة"
              onActionPress={handleAddTask}
            />
          )}
        />

        {/* FAB */}
        <FAB
          icon="plus"
          style={globalStyles.fab}
          onPress={handleAddTask}
          label="مهمة جديدة"
        />

        {/* Filter Modal */}
        <Portal>
          <Modal
            visible={showFilterModal}
            onDismiss={() => setShowFilterModal(false)}
            contentContainerStyle={styles.modal}
          >
            <FilterModal
              filter={filter}
              categories={categories}
              onFilterChange={setFilter}
              onClose={() => setShowFilterModal(false)}
            />
          </Modal>
        </Portal>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  greeting: {
    fontSize: typography.fontSizes['2xl'],
    fontWeight: typography.fontWeights.bold,
    color: colors.zinc[50],
  },
  subtitle: {
    fontSize: typography.fontSizes.base,
    color: colors.zinc[400],
    marginTop: spacing.xs,
  },
  searchBar: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.zinc[800],
  },
  searchInput: {
    color: colors.zinc[100],
  },
  filtersContainer: {
    paddingVertical: spacing.sm,
  },
  filtersContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  filterChip: {
    marginRight: spacing.sm,
    backgroundColor: colors.zinc[800],
    borderColor: colors.zinc[600],
  },
  filterChipText: {
    color: colors.zinc[200],
  },
  listContent: {
    paddingBottom: 100, // Space for FAB
  },
  emptyListContent: {
    flex: 1,
  },
  modal: {
    margin: spacing.lg,
    backgroundColor: colors.zinc[800],
    borderRadius: 12,
    padding: spacing.lg,
  },
});