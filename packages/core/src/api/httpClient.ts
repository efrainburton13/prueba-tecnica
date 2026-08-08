import type { ZodType } from 'zod';

import { getCoreConfig, getFetch } from '../config';
import { ApiError } from '../domain/errors';
import { problemDetailSchema } from '../domain/schemas';
import type { ProblemDetail } from '../domain/types';
import { useAuthStore } from '../store/authStore';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type QueryValue = string | number | boolean | undefined | null;

export interface RequestOptions<T> {
  method?: HttpMethod;

  body?: unknown;

  schema?: ZodType<T>;

  auth?: boolean;
  query?: Record<string, QueryValue>;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

const PROBLEM_JSON = 'application/problem+json';

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const { apiBaseUrl } = getCoreConfig();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null) {
      search.append(key, String(value));
    }
  }
  const queryString = search.toString();
  return queryString ? `${apiBaseUrl}${normalizedPath}?${queryString}` : `${apiBaseUrl}${normalizedPath}`;
}

async function readProblem(response: Response): Promise<ProblemDetail | null> {
  const contentType = response.headers?.get?.('content-type') ?? '';
  const looksLikeJson = contentType.includes('json');
  let raw: unknown;
  try {
    raw = looksLikeJson ? await response.json() : JSON.parse(await response.text());
  } catch {
    return null;
  }
  const parsed = problemDetailSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name?: unknown }).name === 'AbortError'
  );
}

export async function request<T>(path: string, options: RequestOptions<T> = {}): Promise<T> {
  const { method = 'GET', body, schema, auth = true, query, headers, signal } = options;

  if (signal?.aborted) {
    throw ApiError.aborted();
  }

  const url = buildUrl(path, query);
  const requestHeaders: Record<string, string> = { Accept: 'application/json', ...headers };

  if (auth) {
    const { token } = useAuthStore.getState();
    if (token) {
      requestHeaders['Authorization'] = `Bearer ${token}`;
    }
  }
  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  const init: RequestInit = { method, headers: requestHeaders };
  if (body !== undefined) {
    init.body = JSON.stringify(body);
  }

  const controller = new AbortController();
  const timeoutMs = getCoreConfig().requestTimeoutMs;
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const abortFromCaller = () => controller.abort();
  signal?.addEventListener('abort', abortFromCaller);
  init.signal = controller.signal;

  let response: Response;
  try {
    response = await getFetch()(url, init);
  } catch (error) {
    if (signal?.aborted) {
      throw ApiError.aborted();
    }
    if (isAbortError(error) || controller.signal.aborted) {
      throw ApiError.network(
        `El servidor no respondió en ${Math.round(timeoutMs / 1000)} s. Comprueba que el backend esté levantado y accesible desde este dispositivo.`,
        error,
      );
    }
    throw ApiError.network(`No se pudo completar ${method} ${path}`, error);
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', abortFromCaller);
  }

  if (!response.ok) {
    const problem = await readProblem(response);

    if (response.status === 401 && auth) {
      void useAuthStore.getState().logout();
    }
    throw ApiError.fromProblem(response.status, problem, response.statusText || 'Error de la API');
  }

  if (response.status === 204 || response.status === 205) {
    return undefined as T;
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch (error) {
    if (!schema) {
      return undefined as T;
    }
    throw ApiError.invalidResponse(`La respuesta de ${method} ${path} no es JSON válido`, error);
  }

  if (!schema) {
    return payload as T;
  }

  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || '(raíz)'}: ${issue.message}`)
      .join('; ');
    throw ApiError.invalidResponse(
      `La respuesta de ${method} ${path} no cumple el contrato documentado — ${issues}`,
      parsed.error,
    );
  }

  return parsed.data;
}

export const httpClient = {
  get: <T>(path: string, options?: Omit<RequestOptions<T>, 'method' | 'body'>): Promise<T> =>
    request<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions<T>, 'method' | 'body'>): Promise<T> =>
    request<T>(path, { ...options, method: 'POST', body }),
  delete: <T>(path: string, options?: Omit<RequestOptions<T>, 'method' | 'body'>): Promise<T> =>
    request<T>(path, { ...options, method: 'DELETE' }),
} as const;

export { PROBLEM_JSON };
