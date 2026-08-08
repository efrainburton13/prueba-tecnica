INSERT INTO profiles (user_id, username, first_name, last_name, birth_date, alias, created_at, updated_at) VALUES
  ('00000000-0000-0000-0000-000000000006', 'efrain.burton', 'Efrain', 'Burton', DATE '1990-06-14', 'eburton', NOW(), NOW())
ON CONFLICT (user_id) DO NOTHING;
