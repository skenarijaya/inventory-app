export function Flash({ error, ok }: { error?: string; ok?: string }) {
  if (error) return <p role="alert" className="flash-error">{error}</p>;
  if (ok) return <p role="status" className="flash-ok">{ok}</p>;
  return null;
}
