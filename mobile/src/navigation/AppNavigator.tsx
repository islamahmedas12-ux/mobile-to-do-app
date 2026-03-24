'use client';

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuthStore } from '../store/useAuthStore';
import { useAppStore } from '../store/useAppStore';

import { OnboardingScreen } from '../screens/OnboardingScreen';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';
import { RootStackParamList } from '../types';
import { darkTheme } from '../styles/theme';

const Stack = createStackNavigator<RootStackParamList>();

interface AppNavigatorProps {
  onReady?: () => void;
}

export function AppNavigator({ onReady }: AppNavigatorProps) {
  const { isAuthenticated } = useAuthStore();
  const { isOnboardingComplete } = useAppStore();

  const navigationTheme = {
    dark: true,
    colors: {
      primary: darkTheme.colors.primary,
      background: darkTheme.colors.background,
      card: darkTheme.colors.surface,
      text: darkTheme.colors.onSurface,
      border: darkTheme.colors.outline,
      notification: darkTheme.colors.primary,
    },
  };

  const getInitialRouteName = (): keyof RootStackParamList => {
    if (!isOnboardingComplete) return 'Onboarding';
    if (!isAuthenticated) return 'Auth';
    return 'Main';
  };

  return (
    <NavigationContainer theme={navigationTheme} onReady={onReady}>
      <Stack.Navigator
        initialRouteName={getInitialRouteName()}
        screenOptions={{
          headerShown: false,
          gestureEnabled: true,
          animationTypeForReplace: isAuthenticated ? 'push' : 'pop',
        }}
      >
        {!isOnboardingComplete ? (
          <Stack.Screen
            name="Onboarding"
            component={OnboardingScreen}
          />
        ) : !isAuthenticated ? (
          <Stack.Screen
            name="Auth"
            component={AuthNavigator}
          />
        ) : (
          <Stack.Screen
            name="Main"
            component={MainNavigator}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}