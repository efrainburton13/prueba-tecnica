import type { RealtimeStatus } from '@pty/core';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing, typography } from '../theme';
import { describeConnection } from '../utils/connectionStatus';

interface ConnectionBadgeProps {
  status: RealtimeStatus;
}

export function ConnectionBadge({ status }: ConnectionBadgeProps): React.JSX.Element {
  const { label, color } = describeConnection(status);

  return (
    <View style={styles.container} accessibilityRole="text" accessibilityLabel={label}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 2,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.pill,
  },
  label: {
    fontSize: typography.caption.fontSize,
    color: colors.textMuted,
  },
});
