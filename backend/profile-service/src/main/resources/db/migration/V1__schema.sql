CREATE TABLE profiles (
    user_id    UUID        PRIMARY KEY,
    username   VARCHAR(30) NOT NULL,
    first_name VARCHAR(60) NOT NULL,
    last_name  VARCHAR(60) NOT NULL,
    birth_date DATE        NOT NULL,
    alias      VARCHAR(20) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    version    BIGINT      NOT NULL DEFAULT 0
);

CREATE UNIQUE INDEX ux_profiles_alias ON profiles (alias);
