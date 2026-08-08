INSERT INTO users (id, username, password_hash, enabled, created_at) VALUES
  ('00000000-0000-0000-0000-000000000006', 'efrain.burton', '$2a$10$.Zg.7teYQno0Y.aCaxz0mu4/ZZOu4fA2.yGkIKGSuNsTzutn164B.', TRUE, NOW())
ON CONFLICT (id) DO NOTHING;
