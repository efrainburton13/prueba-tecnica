import {
  useLikePost,
  useLogout,
  usePublications,
  useRealtimeLikes,
  type Post,
} from '@pty/core';
import { useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConnectionBadge } from '../components/ConnectionBadge';
import { LikeButton } from '../components/LikeButton';
import { PostCard } from '../components/PostCard';
import { colors, layout, radii, spacing, typography } from '../theme';

const PAGE_SIZE = 20;
const FEED_ERROR = 'No pudimos cargar las publicaciones.';
const FEED_EMPTY = 'Todavía no hay publicaciones.';

export function FeedScreen(): React.JSX.Element {
  const insets = useSafeAreaInsets();

  const feed = usePublications({ size: PAGE_SIZE });
  const likePost = useLikePost();
  const logout = useLogout();
  const { status: realtimeStatus } = useRealtimeLikes();

  const posts = useMemo<Post[]>(
    () => feed.data?.pages.flatMap((page) => page.content) ?? [],
    [feed.data],
  );

  const confirmLogout = useCallback((): void => {
    Alert.alert('Salir', '¿Quieres cerrar tu sesión?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: () => void logout() },
    ]);
  }, [logout]);

  const loadNextPage = useCallback((): void => {
    if (feed.hasNextPage && !feed.isFetchingNextPage) {
      void feed.fetchNextPage();
    }
  }, [feed]);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<Post>) => (
      <PostCard
        post={item}
        action={
          <LikeButton
            liked={item.likedByMe}
            count={item.likeCount}
            onToggle={(nextLiked) => likePost.mutate({ postId: item.id, liked: nextLiked })}
          />
        }
      />
    ),
    [likePost],
  );

  const isInitialLoading = feed.isLoading || (feed.isPending && posts.length === 0);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Text style={styles.brand}>PTY</Text>
        <View style={styles.headerActions}>
          <ConnectionBadge status={realtimeStatus} />
          <Pressable
            onPress={confirmLogout}
            accessibilityRole="button"
            accessibilityLabel="Salir"
            style={({ pressed }) => [styles.logout, pressed && styles.logoutPressed]}
          >
            <Text style={styles.logoutText}>Salir</Text>
          </Pressable>
        </View>
      </View>

      {isInitialLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.brand} />
        </View>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(post) => post.id}
          renderItem={renderItem}
          contentContainerStyle={[
            { paddingBottom: insets.bottom + spacing.xl },
            posts.length === 0 && styles.listEmpty,
          ]}
          ItemSeparatorComponent={Separator}
          onEndReached={loadNextPage}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl
              refreshing={feed.isRefetching && !feed.isFetchingNextPage}
              onRefresh={() => void feed.refetch()}
              tintColor={colors.brand}
              colors={[colors.brand]}
              progressBackgroundColor={colors.surface}
            />
          }
          ListEmptyComponent={
            feed.isError ? (
              <ErrorState onRetry={() => void feed.refetch()} />
            ) : (
              <EmptyState />
            )
          }
          ListFooterComponent={
            feed.isFetchingNextPage ? (
              <View style={styles.footer}>
                <ActivityIndicator color={colors.brand} />
              </View>
            ) : null
          }
          keyboardShouldPersistTaps="handled"
        />
      )}
    </View>
  );
}

function Separator(): React.JSX.Element {
  return <View style={styles.separator} />;
}

function EmptyState(): React.JSX.Element {
  return (
    <View style={styles.center}>
      <Text style={styles.emptyTitle}>{FEED_EMPTY}</Text>
      <Text style={styles.emptyText}>Desliza hacia abajo para actualizar.</Text>
    </View>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }): React.JSX.Element {
  return (
    <View style={styles.center}>
      <Text style={styles.errorTitle}>{FEED_ERROR}</Text>
      <Text style={styles.emptyText}>Vuelve a intentarlo en un momento.</Text>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        accessibilityLabel="Reintentar"
        style={({ pressed }) => [styles.retry, pressed && styles.retryPressed]}
      >
        <Text style={styles.retryText}>Reintentar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: layout.hairline,
    borderBottomColor: colors.border,
  },
  brand: {
    color: colors.text,
    fontSize: typography.title.fontSize,
    fontWeight: typography.title.fontWeight,
    letterSpacing: typography.title.letterSpacing,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  logout: {
    minHeight: layout.minTouchTarget,
    minWidth: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
  },
  logoutPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  logoutText: {
    color: colors.brand,
    fontSize: typography.label.fontSize,
    fontWeight: typography.label.fontWeight,
  },
  listEmpty: {
    flexGrow: 1,
  },
  separator: {
    height: layout.hairline,
    backgroundColor: colors.border,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: typography.heading.fontSize,
    fontWeight: typography.heading.fontWeight,
    textAlign: 'center',
  },
  errorTitle: {
    color: colors.text,
    fontSize: typography.heading.fontSize,
    fontWeight: typography.heading.fontWeight,
    textAlign: 'center',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: typography.body.fontSize,
    textAlign: 'center',
    lineHeight: 21,
  },
  footer: {
    paddingVertical: spacing.lg,
  },
  retry: {
    marginTop: spacing.md,
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    borderRadius: radii.md,
    borderWidth: layout.hairline,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  retryPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  retryText: {
    color: colors.brand,
    fontSize: typography.label.fontSize,
    fontWeight: typography.label.fontWeight,
  },
});
