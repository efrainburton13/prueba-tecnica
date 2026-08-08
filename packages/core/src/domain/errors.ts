import type { FieldError, ProblemDetail } from './types';

export const ERROR_TYPES = {
  validation: 'https://pty.social/errors/validation',
  invalidCredentials: 'https://pty.social/errors/invalid-credentials',
  unauthenticated: 'https://pty.social/errors/unauthenticated',
  forbidden: 'https://pty.social/errors/forbidden',
  notFound: 'https://pty.social/errors/not-found',
  conflict: 'https://pty.social/errors/conflict',
  businessRule: 'https://pty.social/errors/business-rule',
  upstreamUnavailable: 'https://pty.social/errors/upstream-unavailable',
  internal: 'https://pty.social/errors/internal',
} as const;

export const CLIENT_ERROR_TYPES = {
  network: 'https://pty.social/errors/client-network',

  invalidResponse: 'https://pty.social/errors/client-invalid-response',

  aborted: 'https://pty.social/errors/client-aborted',
} as const;

export interface ApiErrorInit {
  status: number;
  type: string;
  title: string;
  detail?: string;
  instance?: string;
  traceId?: string;
  errors?: FieldError[];
  cause?: unknown;
}

export class ApiError extends Error {
  readonly status: number;
  readonly type: string;
  readonly title: string;
  readonly detail: string | undefined;
  readonly instance: string | undefined;
  readonly traceId: string | undefined;
  readonly errors: FieldError[];

  constructor(init: ApiErrorInit) {
    super(init.detail ?? init.title);
    this.name = 'ApiError';
    this.status = init.status;
    this.type = init.type;
    this.title = init.title;
    this.detail = init.detail;
    this.instance = init.instance;
    this.traceId = init.traceId;
    this.errors = init.errors ?? [];
    if (init.cause !== undefined) {
      this.cause = init.cause;
    }

    Object.setPrototypeOf(this, ApiError.prototype);
  }

  static fromProblem(status: number, problem: ProblemDetail | null, fallbackTitle: string): ApiError {
    return new ApiError({
      status: problem?.status ?? status,
      type: problem?.type ?? ERROR_TYPES.internal,
      title: problem?.title ?? fallbackTitle,
      detail: problem?.detail,
      instance: problem?.instance,
      traceId: problem?.traceId,
      errors: problem?.errors,
    });
  }

  static network(detail: string, cause?: unknown): ApiError {
    return new ApiError({
      status: 0,
      type: CLIENT_ERROR_TYPES.network,
      title: 'No se pudo contactar con el servidor',
      detail,
      cause,
    });
  }

  static aborted(detail = 'La petición fue cancelada'): ApiError {
    return new ApiError({
      status: 0,
      type: CLIENT_ERROR_TYPES.aborted,
      title: 'Petición cancelada',
      detail,
    });
  }

  static invalidResponse(detail: string, cause?: unknown): ApiError {
    return new ApiError({
      status: 0,
      type: CLIENT_ERROR_TYPES.invalidResponse,
      title: 'Respuesta inesperada del servidor',
      detail,
      cause,
    });
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isValidation(): boolean {
    return this.status === 400 || this.status === 422;
  }

  fieldError(field: string): string | undefined {
    return this.errors.find((e) => e.field === field)?.message;
  }
}

export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError;
}
