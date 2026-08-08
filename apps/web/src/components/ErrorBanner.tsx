import { GENERIC_ERROR_MESSAGE, resolveErrorMessage, resolveFieldMessages } from '../lib/errorMessage';

export interface ErrorBannerProps {
  error: unknown;
  fallbackMessage?: string;
  onRetry?: () => void;
}

export function ErrorBanner({
  error,
  fallbackMessage = GENERIC_ERROR_MESSAGE,
  onRetry,
}: ErrorBannerProps): JSX.Element | null {
  if (!error) {
    return null;
  }

  const message = resolveErrorMessage(error, fallbackMessage);
  const details = resolveFieldMessages(error);

  return (
    <div className="error-banner" role="alert" aria-live="assertive">
      <div className="error-banner__body">
        <p className="error-banner__message">{message}</p>
        {details.length > 0 ? (
          <ul className="error-banner__details">
            {details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        ) : null}
      </div>
      {onRetry ? (
        <button type="button" className="button" onClick={onRetry}>
          Reintentar
        </button>
      ) : null}
    </div>
  );
}
