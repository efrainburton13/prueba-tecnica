export interface SpinnerProps {
  label?: string;
  full?: boolean;
}

export function Spinner({ label = 'Cargando…', full = false }: SpinnerProps): JSX.Element {
  return (
    <div className={full ? 'spinner-wrap spinner-wrap--full' : 'spinner-wrap'} role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span className="spinner-label">{label}</span>
    </div>
  );
}
