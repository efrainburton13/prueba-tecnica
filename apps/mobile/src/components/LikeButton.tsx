import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, layout, radii, spacing, typography } from '../theme';
import { formatLikeCount } from '../utils/relativeTime';

interface LikeButtonProps {
  liked: boolean;
  count: number;
  onToggle: (nextLiked: boolean) => void;
  disabled?: boolean;
}

export function LikeButton({ liked, count, onToggle, disabled = false }: LikeButtonProps): React.JSX.Element {
  return (
    <Pressable
      onPress={() => onToggle(!liked)}
      disabled={disabled}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      accessibilityRole="button"
      accessibilityState={{ selected: liked, disabled }}
      accessibilityLabel={liked ? 'Te gusta' : 'Me gusta'}
      accessibilityValue={{ text: formatLikeCount(count) }}
      style={({ pressed }) => [
        styles.container,
        liked && styles.containerLiked,
        pressed && styles.containerPressed,
        disabled && styles.containerDisabled,
      ]}
    >
      <Text style={[styles.icon, liked && styles.iconLiked]}>{liked ? '♥' : '♡'}</Text>
      <Text style={[styles.count, liked && styles.countLiked]}>{Math.max(0, count)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minWidth: 72,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: layout.hairline,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  containerLiked: {
    borderColor: colors.like,
  },
  containerPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  containerDisabled: {
    opacity: 0.4,
  },
  icon: {
    fontSize: 17,
    lineHeight: 20,
    color: colors.textMuted,
  },
  iconLiked: {
    color: colors.like,
  },
  count: {
    fontSize: typography.label.fontSize,
    fontWeight: typography.label.fontWeight,
    color: colors.textMuted,
  },
  countLiked: {
    color: colors.like,
  },
});
