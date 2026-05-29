import Link from "next/link";
import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <EmptyState icon={SearchX} title="Page not found" description="This route does not exist in the app." />
      <div className="mt-6 flex justify-center">
        <Button asChild>
          <Link href="/">Go home</Link>
        </Button>
      </div>
    </section>
  );
}
