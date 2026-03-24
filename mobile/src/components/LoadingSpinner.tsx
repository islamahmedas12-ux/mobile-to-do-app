import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';

import { colors, spacing, typography } from '../styles/theme';
import { globalStyles } from '../styles/global';

interface LoadingSpinnerProps {
  message?: string;
  size?: 'small' | 'large';
}

export function LoadingSpinner({
  message = 'جاري التحميل...',
  size = 'large',
}: LoadingSpinnerProps) {
  return (
    <View style={[globalStyles.container, styles.container]}>
      <ActivityIndicator
        animating={true}
        color={colors.indigo[500]}
        size={size}
        style={styles.spinner}
      />
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  spinner: {
    marginBottom: spacing.md,
  },
  message: {
    fontSize: typography.fontSizes.base,
    color: colors.zinc[400],
    textAlign: 'center',
  },
});