import { NavLink, Outlet, useNavigate } from 'react-router-dom';

import { useLogout, useRealtimeLikes } from '@pty/core';

import { ConnectionBadge } from './ConnectionBadge';

export function AppLayout(): JSX.Element {
  const { status } = useRealtimeLikes();
  const logout = useLogout();
  const navigate = useNavigate();

  const handleLogout = async (): Promise<void> => {
    await logout();
    navigate('/login', { replace: true });
  };

  const linkClassName = ({ isActive }: { isActive: boolean }): string =>
    isActive ? 'nav__link nav__link--active' : 'nav__link';

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__inner">
          <span className="brand">PTY</span>

          <nav className="nav" aria-label="Navegación principal">
            <NavLink to="/feed" className={linkClassName}>
              Inicio
            </NavLink>
            <NavLink to="/perfil" className={linkClassName}>
              Mi perfil
            </NavLink>
          </nav>

          <div className="app-header__meta">
            <ConnectionBadge status={status} />
            <button type="button" className="button button--quiet" onClick={() => void handleLogout()}>
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
