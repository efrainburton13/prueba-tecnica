INSERT INTO profiles (user_id, username, first_name, last_name, birth_date, alias) VALUES
  ('00000000-0000-0000-0000-000000000001', 'ana.torres',    'Ana Lucía',      'Torres Bermúdez',  DATE '1994-03-21', 'anitat'),
  ('00000000-0000-0000-0000-000000000002', 'carlos.mendez', 'Carlos Alberto', 'Méndez Quintero',  DATE '1990-11-08', 'charlie'),
  ('00000000-0000-0000-0000-000000000003', 'lucia.rivera',  'Lucía Fernanda', 'Rivera Castillo',  DATE '1997-06-14', 'lu_rivera'),
  ('00000000-0000-0000-0000-000000000004', 'diego.santos',  'Diego Armando',  'Santos Beitía',    DATE '1988-02-19', 'dsantos'),
  ('00000000-0000-0000-0000-000000000005', 'maria.gomez',   'María José',     'Gómez Arauz',      DATE '2000-09-30', 'mgomez')
ON CONFLICT (user_id) DO NOTHING;
