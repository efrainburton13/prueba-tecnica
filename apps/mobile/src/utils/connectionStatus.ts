import type { RealtimeStatus } from '@pty/core';

import { colors } from '../theme';

export interface ConnectionAppearance {
  label: string;
  color: string;
}

export function describeConnection(status: RealtimeStatus): ConnectionAppearance {
  switch (status) {
    case 'connected':
      return { label: 'En línea', color: colors.online };
    case 'connecting':
    case 'reconnecting':
      return { label: 'Conectando…', color: colors.pending };
    case 'error':
    case 'idle':
    default:
      return { label: 'Sin conexión', color: colors.textMuted };
  }
}
