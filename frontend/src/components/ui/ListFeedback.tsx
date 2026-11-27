type Props = {
  pending: boolean;
  error: boolean;
  empty: boolean;
  loading: string;
  emptyMessage: string;
  onRetry: () => void;
};

export function ListFeedback({ pending, error, empty, loading, emptyMessage, onRetry }: Props) {
  if (pending) return <p role="status" className="rounded-lg bg-white p-5 text-center text-neutral-600">{loading}</p>;
  if (error) return <div role="alert" className="rounded-lg bg-red-50 p-5 text-center text-red-800">
    No se pudieron cargar los datos. <button type="button" className="font-semibold underline" onClick={onRetry}>Reintentar</button>
  </div>;
  if (empty) return <p className="rounded-lg bg-white p-5 text-center text-neutral-600">{emptyMessage}</p>;
  return null;
}
