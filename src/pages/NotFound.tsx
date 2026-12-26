import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--fs-canvas)] px-4 text-[var(--fs-ink)]">
      <div className="ledger-card max-w-md rounded-lg p-10 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--fs-muted)]">404</p>
        <h1 className="font-display mt-2 text-3xl">Page not found</h1>
        <p className="mt-2 text-sm text-[var(--fs-body)]">
          The page you tried to open does not exist or has been moved.
        </p>
        <Button asChild size="sm" className="fs-btn-primary mt-6 rounded-md px-5 text-xs font-medium">
          <Link to="/">Back to FraudShield</Link>
        </Button>
      </div>
    </div>
  );
}
