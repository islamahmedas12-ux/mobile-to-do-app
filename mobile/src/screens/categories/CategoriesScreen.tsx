import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
} from 'react-native';
import { FAB, Card, IconButton } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { useTaskStore } from '../../store/useTaskStore';
import { Category } from '../../types';
import { colors, spacing, typography } from '../../styles/theme';
import { globalStyles } from '../../styles/global';
import { EmptyState } from '../../components/EmptyState';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export function CategoriesScreen() {
  const { categories, isLoading, fetchCategories } = useTaskStore();

  useEffect(() => {
    fetchCategories();
  }, []);

  const renderCategoryItem = ({ item }: { item: Category }) => (
    <Card style={styles.categoryCard}>
      <View style={styles.categoryContent}>
        <View style={styles.categoryHeader}>
          <View style={styles.categoryIconContainer}>
            <Icon
              name={item.icon || 'folder'}
              size={24}
              color={item.color || colors.indigo[400]}
            />
          </View>
          <View style={styles.categoryInfo}>
            <Text style={styles.categoryName}>{item.name}</Text>
            <Text style={styles.categoryCount}>
              {item.taskCount} مهمة
            </Text>
          </View>
        </View>
        <IconButton
          icon="dots-vertical"
          size={20}
          iconColor={colors.zinc[400]}
          onPress={() => {
            // TODO: Show category options menu
          }}
        />
      </View>
    </Card>
  );

  if (isLoading && categories.length === 0) {
    return <LoadingSpinner message="جاري تحميل التصنيفات..." />;
  }

  return (
    <SafeAreaView style={globalStyles.container}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>التصنيفات</Text>
          <Text style={styles.subtitle}>
            {categories.length} تصنيف
          </Text>
        </View>

        {/* Categories List */}
        <FlatList
          data={categories}
          keyExtractor={(item) => item.id}
          renderItem={renderCategoryItem}
          contentContainerStyle={[
            styles.listContent,
            categories.length === 0 && styles.emptyListContent,
          ]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={() => (
            <EmptyState
              title="لا توجد تصنيفات"
              description="ابدأ بإنشاء تصنيف لتنظيم مهامك"
              icon="folder-plus-outline"
              actionText="إضافة تصنيف"
              onActionPress={() => {
                // TODO: Navigate to add category
              }}
            />
          )}
        />

        {/* FAB */}
        <FAB
          icon="plus"
          style={globalStyles.fab}
          onPress={() => {
            // TODO: Navigate to add category
          }}
          label="تصنيف جديد"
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
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  title: {
    fontSize: typography.fontSizes['2xl'],
    fontWeight: typography.fontWeights.bold,
    color: colors.zinc[50],
  },
  subtitle: {
    fontSize: typography.fontSizes.base,
    color: colors.zinc[400],
    marginTop: spacing.xs,
  },
  listContent: {
    paddingBottom: 100, // Space for FAB
  },
  emptyListContent: {
    flex: 1,
  },
  categoryCard: {
    marginHorizontal: spacing.lg,
    marginVertical: spacing.xs,
    backgroundColor: colors.zinc[800],
  },
  categoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  categoryHeader: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.zinc[700],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.medium,
    color: colors.zinc[100],
  },
  categoryCount: {
    fontSize: typography.fontSizes.sm,
    color: colors.zinc[400],
    marginTop: spacing.xs,
  },
});