import { useId, useState, type FormEvent } from 'react';

import { useCreatePost } from '@pty/core';

import { CREATE_POST_ERROR_MESSAGE } from '../lib/errorMessage';
import { ErrorBanner } from './ErrorBanner';

export const MAX_MESSAGE_LENGTH = 500;

export function CreatePostForm(): JSX.Element {
  const [message, setMessage] = useState('');
  const createPost = useCreatePost();
  const fieldId = useId();

  const trimmed = message.trim();
  const atLimit = message.length === MAX_MESSAGE_LENGTH;
  const canSubmit = trimmed.length > 0 && !createPost.isPending;

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }
    createPost.mutate({ message: trimmed }, { onSuccess: () => setMessage('') });
  };

  return (
    <form className="card composer" onSubmit={handleSubmit} aria-label="Crear publicación">
      <label className="visually-hidden" htmlFor={fieldId}>
        ¿Qué estás pensando?
      </label>
      <textarea
        id={fieldId}
        className="composer__input"
        name="message"
        rows={3}
        maxLength={MAX_MESSAGE_LENGTH}
        placeholder="¿Qué estás pensando?"
        value={message}
        disabled={createPost.isPending}
        aria-describedby={`${fieldId}-counter`}
        onChange={(event) => setMessage(event.target.value.slice(0, MAX_MESSAGE_LENGTH))}
      />

      <div className="composer__footer">
        <span
          id={`${fieldId}-counter`}
          className={atLimit ? 'composer__counter composer__counter--limit' : 'composer__counter'}
          aria-live="polite"
        >
          {message.length}/{MAX_MESSAGE_LENGTH}
        </span>
        <button type="submit" className="button button--primary" disabled={!canSubmit}>
          {createPost.isPending ? 'Publicando…' : 'Publicar'}
        </button>
      </div>

      {createPost.error ? (
        <ErrorBanner error={createPost.error} fallbackMessage={CREATE_POST_ERROR_MESSAGE} />
      ) : null}
    </form>
  );
}
