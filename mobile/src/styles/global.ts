import { StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, typography } from './theme';

export const globalStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.zinc[900],
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.zinc[900],
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  padding: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  marginBottom: {
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: colors.zinc[800],
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginVertical: spacing.xs,
    marginHorizontal: spacing.md,
  },
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  button: {
    borderRadius: borderRadius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  primaryButton: {
    backgroundColor: colors.indigo[500],
  },
  secondaryButton: {
    backgroundColor: colors.zinc[700],
    borderWidth: 1,
    borderColor: colors.zinc[600],
  },
  input: {
    backgroundColor: colors.zinc[800],
    borderColor: colors.zinc[600],
    borderWidth: 1,
    borderRadius: borderRadius.sm,
    color: colors.zinc[100],
    padding: spacing.sm,
  },
  text: {
    color: colors.zinc[100],
    fontSize: typography.fontSizes.base,
  },
  textSecondary: {
    color: colors.zinc[400],
    fontSize: typography.fontSizes.sm,
  },
  title: {
    color: colors.zinc[50],
    fontSize: typography.fontSizes['2xl'],
    fontWeight: typography.fontWeights.bold,
  },
  subtitle: {
    color: colors.zinc[300],
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.medium,
  },
  separator: {
    height: 1,
    backgroundColor: colors.zinc[700],
    marginVertical: spacing.sm,
  },
  fab: {
    position: 'absolute',
    margin: spacing.md,
    right: 0,
    bottom: 0,
    backgroundColor: colors.indigo[500],
  },
});