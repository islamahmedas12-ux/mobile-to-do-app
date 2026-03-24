import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { TaskListScreen } from '../screens/tasks/TaskListScreen';
import { TaskDetailScreen } from '../screens/tasks/TaskDetailScreen';
import { AddTaskScreen } from '../screens/tasks/AddTaskScreen';
import { EditTaskScreen } from '../screens/tasks/EditTaskScreen';
import { CategoriesScreen } from '../screens/categories/CategoriesScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';

import { MainTabParamList, TaskStackParamList } from '../types';
import { colors } from '../styles/theme';

const Tab = createBottomTabNavigator<MainTabParamList>();
const TaskStack = createStackNavigator<TaskStackParamList>();

function TaskNavigator() {
  return (
    <TaskStack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
      }}
    >
      <TaskStack.Screen name="TaskList" component={TaskListScreen} />
      <TaskStack.Screen
        name="TaskDetail"
        component={TaskDetailScreen}
        options={{
          cardStyleInterpolator: ({ current, layouts }) => ({
            cardStyle: {
              transform: [
                {
                  translateY: current.progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [layouts.screen.height, 0],
                  }),
                },
              ],
            },
          }),
        }}
      />
      <TaskStack.Screen
        name="AddTask"
        component={AddTaskScreen}
        options={{
          cardStyleInterpolator: ({ current, layouts }) => ({
            cardStyle: {
              transform: [
                {
                  translateY: current.progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [layouts.screen.height, 0],
                  }),
                },
              ],
            },
          }),
        }}
      />
      <TaskStack.Screen
        name="EditTask"
        component={EditTaskScreen}
        options={{
          cardStyleInterpolator: ({ current, layouts }) => ({
            cardStyle: {
              transform: [
                {
                  translateY: current.progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [layouts.screen.height, 0],
                  }),
                },
              ],
            },
          }),
        }}
      />
    </TaskStack.Navigator>
  );
}

export function MainNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.zinc[800],
          borderTopColor: colors.zinc[700],
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.indigo[400],
        tabBarInactiveTintColor: colors.zinc[500],
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
      }}
    >
      <Tab.Screen
        name="Tasks"
        component={TaskNavigator}
        options={{
          tabBarLabel: 'المهام',
          tabBarIcon: ({ color, size }) => (
            <Icon name="check-circle-outline" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Categories"
        component={CategoriesScreen}
        options={{
          tabBarLabel: 'التصنيفات',
          tabBarIcon: ({ color, size }) => (
            <Icon name="folder-outline" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'الملف الشخصي',
          tabBarIcon: ({ color, size }) => (
            <Icon name="account-outline" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}