import { useMyProfile } from '@pty/core';

import { ErrorBanner } from '../components/ErrorBanner';
import { Spinner } from '../components/Spinner';
import { formatBirthDate } from '../lib/format';
import { PROFILE_ERROR_MESSAGE } from '../lib/errorMessage';

export function ProfilePage(): JSX.Element {
  const query = useMyProfile();

  if (query.error) {
    return (
      <ErrorBanner error={query.error} fallbackMessage={PROFILE_ERROR_MESSAGE} onRetry={() => void query.refetch()} />
    );
  }

  const profile = query.data;
  if (!profile) {
    return <Spinner label="Cargando perfil…" />;
  }

  return (
    <section className="card profile" aria-labelledby="profile-title">
      <h1 className="profile__title" id="profile-title">
        Mi perfil
      </h1>

      <header className="profile__header">
        <span className="avatar avatar--lg" aria-hidden="true">
          {profile.alias.slice(0, 2).toUpperCase()}
        </span>
        <div>
          <p className="profile__name">
            {profile.firstName} {profile.lastName}
          </p>
          <p className="profile__username">@{profile.username}</p>
        </div>
      </header>

      <dl className="profile__grid">
        <div className="profile__row">
          <dt>Nombre</dt>
          <dd>{profile.firstName}</dd>
        </div>
        <div className="profile__row">
          <dt>Apellidos</dt>
          <dd>{profile.lastName}</dd>
        </div>
        <div className="profile__row">
          <dt>Fecha de nacimiento</dt>
          <dd>{formatBirthDate(profile.birthDate)}</dd>
        </div>
        <div className="profile__row">
          <dt>Alias</dt>
          <dd>{profile.alias}</dd>
        </div>
        <div className="profile__row">
          <dt>Usuario</dt>
          <dd>{profile.username}</dd>
        </div>
        <div className="profile__row">
          <dt>Edad</dt>
          <dd>{profile.age} años</dd>
        </div>
      </dl>
    </section>
  );
}
