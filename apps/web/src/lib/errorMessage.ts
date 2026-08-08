import { ERROR_TYPES, isApiError } from '@pty/core';

export const GENERIC_ERROR_MESSAGE = 'Algo no salió bien. Vuelve a intentarlo.';
export const LOGIN_ERROR_MESSAGE = 'No pudimos entrar con esos datos.';
export const FEED_ERROR_MESSAGE = 'No pudimos cargar las publicaciones.';
export const CREATE_POST_ERROR_MESSAGE = 'No pudimos publicar tu mensaje.';
export const PROFILE_ERROR_MESSAGE = 'No pudimos cargar tu perfil.';

const USER_FACING_TYPES: ReadonlySet<string> = new Set([
  ERROR_TYPES.validation,
  ERROR_TYPES.invalidCredentials,
  ERROR_TYPES.businessRule,
  ERROR_TYPES.conflict,
  ERROR_TYPES.notFound,
  ERROR_TYPES.forbidden,
]);

const TECHNICAL_TERMS =
  /\b(api|gateway|endpoint|token|jwt|bearer|websocket|stomp|socket|servidor|server|backend|host|cors|dns|http|https|url|uri|json|sql|uuid|null|undefined|exception|stack|trace|traceid|timeout|request|response|status)\b/i;

const MAX_DETAIL_LENGTH = 160;

function isUserFriendly(text: string | undefined): text is string {
  if (!text) {
    return false;
  }
  const trimmed = text.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_DETAIL_LENGTH) {
    return false;
  }
  if (TECHNICAL_TERMS.test(trimmed)) {
    return false;
  }
  return !/[<>{}[\]|\\]|\bhttps?:/i.test(trimmed);
}

export function resolveErrorMessage(error: unknown, fallback: string = GENERIC_ERROR_MESSAGE): string {
  if (!isApiError(error)) {
    return fallback;
  }
  if (USER_FACING_TYPES.has(error.type) && isUserFriendly(error.detail)) {
    return error.detail;
  }
  return fallback;
}

export function resolveFieldMessages(error: unknown): string[] {
  if (!isApiError(error)) {
    return [];
  }
  return error.errors.map((fieldError) => fieldError.message).filter(isUserFriendly);
}
