import { useId, useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import { selectIsAuthenticated, useAuthStore, useLogin } from '@pty/core';

import { ErrorBanner } from '../components/ErrorBanner';
import { LOGIN_ERROR_MESSAGE } from '../lib/errorMessage';

interface LocationState {
  from?: string;
}

export function LoginPage(): JSX.Element {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const login = useLogin();
  const location = useLocation();
  const usernameId = useId();
  const passwordId = useId();

  if (isAuthenticated) {
    const state = location.state as LocationState | null;
    return <Navigate to={state?.from ?? '/feed'} replace />;
  }

  const canSubmit = username.trim().length > 0 && password.length > 0 && !login.isPending;

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }
    login.mutate({ username: username.trim(), password });
  };

  return (
    <div className="auth-screen">
      <section className="card auth-card">
        <h1 className="auth-card__brand">PTY</h1>
        <p className="auth-card__subtitle">Conecta con tu gente.</p>

        <form onSubmit={handleSubmit} aria-label="Iniciar sesión" noValidate>
          <div className="field">
            <label htmlFor={usernameId}>Usuario</label>
            <input
              id={usernameId}
              name="username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              value={username}
              disabled={login.isPending}
              onChange={(event) => setUsername(event.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor={passwordId}>Contraseña</label>
            <input
              id={passwordId}
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              disabled={login.isPending}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          {login.error ? <ErrorBanner error={login.error} fallbackMessage={LOGIN_ERROR_MESSAGE} /> : null}

          <button type="submit" className="button button--primary button--block" disabled={!canSubmit}>
            {login.isPending ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
      </section>
    </div>
  );
}
