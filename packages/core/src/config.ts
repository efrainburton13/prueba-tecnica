export interface TokenStorage {
  get(): Promise<string | null>;
  set(token: string): Promise<void>;
  clear(): Promise<void>;
}

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export interface CoreConfigInput {
  apiBaseUrl: string;

  wsUrl?: string;
  storage: TokenStorage;

  fetchImpl?: FetchLike;

  reconnectDelayMs?: number;

  requestTimeoutMs?: number;
}

export interface CoreConfig extends Required<Omit<CoreConfigInput, 'fetchImpl'>> {
  fetchImpl: FetchLike | undefined;
}

let currentConfig: CoreConfig | null = null;

export function createMemoryTokenStorage(): TokenStorage {
  let token: string | null = null;
  return {
    async get() {
      return token;
    },
    async set(value: string) {
      token = value;
    },
    async clear() {
      token = null;
    },
  };
}

export function deriveWebSocketUrl(apiBaseUrl: string): string {
  const base = apiBaseUrl.replace(/\/+$/, '');
  if (base.startsWith('https://')) {
    return `wss://${base.slice('https://'.length)}/ws`;
  }
  if (base.startsWith('http://')) {
    return `ws://${base.slice('http://'.length)}/ws`;
  }
  return `${base}/ws`;
}

export function configureCore(input: CoreConfigInput): CoreConfig {
  const apiBaseUrl = input.apiBaseUrl.replace(/\/+$/, '');
  currentConfig = {
    apiBaseUrl,
    wsUrl: input.wsUrl && input.wsUrl.trim() !== '' ? input.wsUrl : deriveWebSocketUrl(apiBaseUrl),
    storage: input.storage,
    reconnectDelayMs: input.reconnectDelayMs ?? 5000,
    requestTimeoutMs: input.requestTimeoutMs ?? 15000,
    fetchImpl: input.fetchImpl,
  };
  return currentConfig;
}

export function getCoreConfig(): CoreConfig {
  if (currentConfig === null) {
    throw new Error(
      '@pty/core no está configurado: llama a configureCore({ apiBaseUrl, wsUrl, storage }) al arrancar la app.',
    );
  }
  return currentConfig;
}

export function isCoreConfigured(): boolean {
  return currentConfig !== null;
}

export function getFetch(): FetchLike {
  const configured = getCoreConfig().fetchImpl;
  if (configured) {
    return configured;
  }
  if (typeof fetch !== 'function') {
    throw new Error('No hay `fetch` disponible en este entorno: pásalo en configureCore({ fetchImpl }).');
  }

  return (input, init) => fetch(input, init);
}

export function resetCoreConfig(): void {
  currentConfig = null;
}
