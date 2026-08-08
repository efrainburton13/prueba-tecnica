import type { Post } from '@pty/core';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing, typography } from '../theme';
import { formatRelativeTime } from '../utils/relativeTime';

interface PostCardProps {
  post: Post;
  action: React.ReactNode;
}

function initialsOf(value: string): string {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return '?';
  }
  return trimmed.slice(0, 2).toUpperCase();
}

export const PostCard = memo(function PostCard({ post, action }: PostCardProps): React.JSX.Element {
  const alias = post.authorAlias.length > 0 ? post.authorAlias : post.authorUsername;
  const publishedAt = formatRelativeTime(post.publishedAt);

  return (
    <View style={styles.card}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initialsOf(alias)}</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.identity} numberOfLines={1}>
          <Text style={styles.alias}>{alias}</Text>
          <Text style={styles.meta}>{`  @${post.authorUsername}`}</Text>
          {publishedAt.length > 0 ? <Text style={styles.meta}>{`  ·  ${publishedAt}`}</Text> : null}
        </Text>

        <Text style={styles.message}>{post.message}</Text>

        <View style={styles.footer}>{action}</View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.brand,
    fontSize: typography.label.fontSize,
    fontWeight: typography.label.fontWeight,
  },
  content: {
    flex: 1,
    gap: spacing.sm,
  },
  identity: {
    fontSize: typography.heading.fontSize,
  },
  alias: {
    color: colors.text,
    fontSize: typography.heading.fontSize,
    fontWeight: typography.heading.fontWeight,
  },
  meta: {
    color: colors.textMuted,
    fontSize: typography.caption.fontSize,
  },
  message: {
    color: colors.text,
    fontSize: typography.body.fontSize,
    lineHeight: 22,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
});
