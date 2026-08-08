package com.pty.social.post.application;

import com.pty.social.common.error.DomainException;
import com.pty.social.common.security.AuthenticatedUser;
import com.pty.social.common.web.observability.AuditLogger;
import com.pty.social.post.domain.model.AuthorSnapshot;
import com.pty.social.post.domain.model.Post;
import com.pty.social.post.domain.model.PostMessage;
import com.pty.social.post.domain.port.AuthorDirectory;
import com.pty.social.post.domain.port.PostLikeRepository;
import com.pty.social.post.domain.port.PostRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class PostService {
    private static final int MAX_PAGE_SIZE = 50;

    private final PostRepository posts;
    private final PostLikeRepository likes;
    private final AuthorDirectory authors;
    private final ApplicationEventPublisher events;
    private final AuditLogger audit;

    public PostService(PostRepository posts, PostLikeRepository likes, AuthorDirectory authors,
                       ApplicationEventPublisher events, AuditLogger audit) {
        this.posts = posts;
        this.likes = likes;
        this.authors = authors;
        this.events = events;
        this.audit = audit;
    }

    @Transactional
    public PostView publish(AuthenticatedUser author, String rawMessage) {
        AuthorSnapshot snapshot = authors.resolve(author.id(), author.username());
        Post post = posts.save(Post.publish(snapshot, new PostMessage(rawMessage)));

        audit.record("POST_PUBLISHED", author.id().toString(), post.id().toString(),
                Map.of("length", post.message().length()));
        events.publishEvent(new PostPublishedEvent(post));

        return PostView.of(post, false);
    }

    @Transactional(readOnly = true)
    public Page<PostView> feed(AuthenticatedUser viewer, int page, int size, FeedScope scope) {
        int safeSize = Math.clamp(size, 1, MAX_PAGE_SIZE);
        var pageable = PageRequest.of(Math.max(page, 0), safeSize, Sort.by(Sort.Direction.DESC, "publishedAt"));

        UUID excluded = scope == FeedScope.OTHERS ? viewer.id() : null;
        Page<Post> found = posts.findFeed(excluded, pageable);

        List<UUID> ids = found.getContent().stream().map(Post::id).toList();
        Set<UUID> liked = ids.isEmpty() ? Set.of() : likes.findLikedPostIds(viewer.id(), ids);

        return found.map(post -> PostView.of(post, liked.contains(post.id())));
    }

    @Transactional(readOnly = true)
    public PostView findById(AuthenticatedUser viewer, UUID postId) {
        Post post = requirePost(postId);
        return PostView.of(post, likes.exists(postId, viewer.id()));
    }

    @Transactional
    public LikeResult like(AuthenticatedUser actor, UUID postId) {
        requirePost(postId);
        boolean changed = likes.like(postId, actor.id());
        int count = posts.synchronizeLikeCount(postId);

        if (changed) {
            audit.record("POST_LIKED", actor.id().toString(), postId.toString(), Map.of("likeCount", count));
            events.publishEvent(new LikeChangedEvent(postId, count, actor.id(), true));
        }
        return new LikeResult(postId, count, true);
    }

    @Transactional
    public LikeResult unlike(AuthenticatedUser actor, UUID postId) {
        requirePost(postId);
        boolean changed = likes.unlike(postId, actor.id());
        int count = posts.synchronizeLikeCount(postId);

        if (changed) {
            audit.record("POST_UNLIKED", actor.id().toString(), postId.toString(), Map.of("likeCount", count));
            events.publishEvent(new LikeChangedEvent(postId, count, actor.id(), false));
        }
        return new LikeResult(postId, count, false);
    }

    private Post requirePost(UUID postId) {
        return posts.findById(postId)
                .orElseThrow(() -> DomainException.notFound("La publicación solicitada no existe"));
    }

    public enum FeedScope {
        OTHERS,

        ALL;

        public static FeedScope from(String raw) {
            if (raw == null || raw.isBlank()) return OTHERS;
            return switch (raw.toLowerCase()) {
                case "all" -> ALL;
                case "others" -> OTHERS;
                default -> throw DomainException.validation("El parámetro 'scope' sólo admite 'others' o 'all'");
            };
        }
    }

    public record PostView(UUID id, String message, UUID authorId, String authorUsername, String authorAlias,
                           java.time.Instant publishedAt, int likeCount, boolean likedByMe) {
        public static PostView of(Post post, boolean likedByMe) {
            return new PostView(post.id(), post.message(), post.authorId(), post.authorUsername(),
                    post.authorAlias(), post.publishedAt(), post.likeCount(), likedByMe);
        }
    }

    public record LikeResult(UUID postId, int likeCount, boolean likedByMe) { }

    public record LikeChangedEvent(UUID postId, int likeCount, UUID actorId, boolean liked) { }

    public record PostPublishedEvent(Post post) { }
}
