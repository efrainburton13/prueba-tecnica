import type { RealtimeStatus } from '@pty/core';

export interface ConnectionBadgeProps {
  status: RealtimeStatus;
}

interface BadgeAppearance {
  label: string;
  tone: 'online' | 'pending' | 'offline';
}

const APPEARANCE: Record<RealtimeStatus, BadgeAppearance> = {
  idle: { label: 'Sin conexión', tone: 'offline' },
  connecting: { label: 'Conectando…', tone: 'pending' },
  connected: { label: 'En línea', tone: 'online' },
  reconnecting: { label: 'Conectando…', tone: 'pending' },
  error: { label: 'Sin conexión', tone: 'offline' },
};

export function ConnectionBadge({ status }: ConnectionBadgeProps): JSX.Element {
  const appearance = APPEARANCE[status];

  return (
    <span className={`status status--${appearance.tone}`} data-status={status} role="status" aria-live="polite">
      <span className="status__dot" aria-hidden="true" />
      <span className="status__label">{appearance.label}</span>
    </span>
  );
}
