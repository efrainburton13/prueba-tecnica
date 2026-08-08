INSERT INTO posts (id, message, author_id, author_username, author_alias, published_at, like_count) VALUES
  ('10000000-0000-0000-0000-000000000001',
   'Arrancando el lunes con café y una lista de pendientes que da miedo. ¿Alguien más?',
   '00000000-0000-0000-0000-000000000001', 'ana.torres', 'anitat', NOW() - INTERVAL '5 hours', 0),
  ('10000000-0000-0000-0000-000000000002',
   'Tres años esperando esta mudanza y por fin dormí en casa nueva. Recomiendo no repetirlo.',
   '00000000-0000-0000-0000-000000000002', 'carlos.mendez', 'charlie', NOW() - INTERVAL '4 hours', 0),
  ('10000000-0000-0000-0000-000000000003',
   'Recomendación del día: el ceviche de la esquina de la 12 con Balboa. No pregunten, vayan.',
   '00000000-0000-0000-0000-000000000003', 'lucia.rivera', 'lu_rivera', NOW() - INTERVAL '3 hours', 0),
  ('10000000-0000-0000-0000-000000000004',
   'Casco Viejo a las 6 de la tarde no tiene nada que envidiarle a ninguna postal.',
   '00000000-0000-0000-0000-000000000004', 'diego.santos', 'dsantos', NOW() - INTERVAL '2 hours', 0),
  ('10000000-0000-0000-0000-000000000005',
   'Ya es viernes y el tráfico de la Cincuentena sigue igual. Alguien invente algo, por favor.',
   '00000000-0000-0000-0000-000000000005', 'maria.gomez', 'mgomez', NOW() - INTERVAL '1 hour', 0)
ON CONFLICT (id) DO NOTHING;

INSERT INTO post_likes (post_id, user_id) VALUES
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002'),
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000004'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000005'),
  ('10000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000004')
ON CONFLICT (post_id, user_id) DO NOTHING;

UPDATE posts p SET like_count = (SELECT COUNT(*) FROM post_likes l WHERE l.post_id = p.id);
