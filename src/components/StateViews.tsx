export function LoadingView() {
  return (
    <div className="stack" role="status" aria-live="polite" aria-label="Loading LeetCode statistics">
      <div className="grid-top">
        <div className="panel skeleton" style={{ height: 250 }} />
        <div className="tiles">
          {[0, 1, 2, 3].map((i) => <div key={i} className="tile skeleton" style={{ height: 118 }} />)}
        </div>
      </div>
      <div className="panel skeleton" style={{ height: 250 }} />
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export function ErrorView({ message, onRetry, disabled }: { message: string; onRetry: () => void; disabled: boolean }) {
  return (
    <div className="panel state" role="alert">
      <h2>Couldn’t load LeetCode stats</h2>
      <p>{message}</p>
      <button className="btn btn-primary" onClick={onRetry} disabled={disabled}>Try again</button>
    </div>
  );
}

export function EmptyView() {
  return (
    <div className="panel state">
      <h2>No solved problems yet</h2>
      <p>This profile exists but has no accepted submissions. Solve a problem on LeetCode, then press Refresh stats.</p>
    </div>
  );
}
