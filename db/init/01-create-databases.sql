CREATE DATABASE social_auth OWNER social;
COMMENT ON DATABASE social_auth IS 'auth-service: usuarios y credenciales (BCrypt). Emisor de los JWT.';

CREATE DATABASE social_profile OWNER social;
COMMENT ON DATABASE social_profile IS 'profile-service: datos personales del perfil. Dato sensible, nunca anónimo.';

CREATE DATABASE social_post OWNER social;
COMMENT ON DATABASE social_post IS 'post-service: publicaciones, likes y difusión en tiempo real.';

