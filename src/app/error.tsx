'use client';

import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Last-resort error screen. Shows the actual error message (and the server's
 * digest id, when the error came from the server) so a bug report can say
 * exactly what broke instead of just "something went wrong".
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const detail = [error?.name && error.name !== 'Error' ? error.name : null, error?.message || null]
    .filter(Boolean)
    .join(': ');

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg px-6 text-center text-ink">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-dim text-danger">
        <AlertTriangle size={22} />
      </div>
      <h1 className="font-display text-2xl tracking-wide">Something went wrong</h1>
      <p className="max-w-sm text-sm text-ink-muted">
        An unexpected error occurred. You can try again, or head back to the dashboard.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button size="lg" onClick={reset}>
          Try Again
        </Button>
        <a
          href="/dashboard"
          className="inline-flex h-12 items-center rounded-md border border-line px-5 font-semibold text-ink hover:bg-surface"
        >
          Dashboard
        </a>
      </div>
      {detail || error?.digest ? (
        <details className="mt-2 w-full max-w-md rounded-md border border-line bg-surface p-3 text-start" open>
          <summary className="cursor-pointer font-mono text-[11px] uppercase tracking-widest text-ink-faint">Error details</summary>
          {detail ? <p className="mt-2 break-words font-mono text-xs text-danger">{detail}</p> : null}
          {error?.digest ? <p className="mt-1 font-mono text-[11px] text-ink-faint">Digest: {error.digest}</p> : null}
        </details>
      ) : null}
    </div>
  );
}
