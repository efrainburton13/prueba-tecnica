export interface LikeButtonProps {
  likeCount: number;
  likedByMe: boolean;
  pending?: boolean;
  onToggle: (liked: boolean) => void;
}

export function LikeButton({ likeCount, likedByMe, pending = false, onToggle }: LikeButtonProps): JSX.Element {
  return (
    <button
      type="button"
      className={likedByMe ? 'like-button like-button--on' : 'like-button'}
      aria-pressed={likedByMe}
      disabled={pending}
      onClick={() => onToggle(!likedByMe)}
    >
      <span className="like-button__icon" aria-hidden="true">
        ♥
      </span>
      <span className="like-button__label">{likedByMe ? 'Te gusta' : 'Me gusta'}</span>
      <span className="like-button__count">{likeCount}</span>
    </button>
  );
}
