INSERT INTO posts (id, message, author_id, author_username, author_alias, published_at, like_count) VALUES
  ('10000000-0000-0000-0000-000000000006',
   'Estrenando cuenta. A ver qué se cuenta por aquí.',
   '00000000-0000-0000-0000-000000000006', 'efrain.burton', 'eburton', NOW() - INTERVAL '30 minutes', 0)
ON CONFLICT (id) DO NOTHING;

INSERT INTO post_likes (post_id, user_id) VALUES
  ('10000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000003')
ON CONFLICT (post_id, user_id) DO NOTHING;

UPDATE posts p SET like_count = (SELECT COUNT(*) FROM post_likes l WHERE l.post_id = p.id)
WHERE p.id = '10000000-0000-0000-0000-000000000006';
