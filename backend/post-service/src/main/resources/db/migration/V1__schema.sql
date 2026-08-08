CREATE TABLE posts (
    id              UUID          PRIMARY KEY,
    message         VARCHAR(500)  NOT NULL,
    author_id       UUID          NOT NULL,
    author_username VARCHAR(30)   NOT NULL,
    author_alias    VARCHAR(30)   NOT NULL,
    published_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    like_count      INTEGER       NOT NULL DEFAULT 0 CHECK (like_count >= 0),
    version         BIGINT        NOT NULL DEFAULT 0
);

CREATE INDEX ix_posts_published_at ON posts (published_at DESC);
CREATE INDEX ix_posts_author_published ON posts (author_id, published_at DESC);

CREATE TABLE post_likes (
    post_id  UUID        NOT NULL REFERENCES posts (id) ON DELETE CASCADE,
    user_id  UUID        NOT NULL,
    liked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (post_id, user_id)
);

CREATE INDEX ix_post_likes_user ON post_likes (user_id);
