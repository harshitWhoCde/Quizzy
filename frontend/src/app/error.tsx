"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <EmptyState
        icon={AlertTriangle}
        title="Something went wrong"
        description={error.message || "The page failed to render."}
        action={{ label: "Try again", onClick: reset }}
      />
    </section>
  );
}
