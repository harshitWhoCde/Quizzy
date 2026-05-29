"use client";

import Link from "next/link";
import { BookOpen, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { QuizCard } from "@/features/quizzes/quiz-card";
import { useQuizzes } from "@/features/quizzes/quiz-hooks";
import { useAuthStore } from "@/stores/auth-store";

export default function QuizzesPage() {
  const [search, setSearch] = useState("");
  const { data, isError, isLoading } = useQuizzes();
  const user = useAuthStore((state) => state.user);
  const canCreate = user ? ["creator", "admin"].includes(user.role) : false;
  const quizzes = data?.data ?? [];
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return quizzes;

    return quizzes.filter((quiz) =>
      [quiz.title, quiz.description, ...(quiz.tags ?? [])].some((value) => value?.toLowerCase().includes(term))
    );
  }, [quizzes, search]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Library"
        title="Published quizzes"
        description="This list comes from GET /api/v1/quizzes, which only returns published quizzes."
        actions={
          canCreate ? (
            <Button asChild>
              <Link href="/quizzes/create">
                <Plus className="h-4 w-4" />
                Create
              </Link>
            </Button>
          ) : null
        }
      />

      <div className="mt-8 flex max-w-xl items-center gap-3 rounded-xl border bg-background/70 px-4">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search title, description, or tags"
          className="border-0 bg-transparent px-0 focus-visible:ring-0"
        />
      </div>

      {isLoading ? (
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-72" />
          ))}
        </div>
      ) : isError ? (
        <div className="mt-8">
          <EmptyState
            icon={BookOpen}
            title="Quizzes unavailable"
            description="The frontend could not reach the published quiz endpoint."
          />
        </div>
      ) : filtered.length ? (
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((quiz) => (
            <QuizCard key={quiz._id} quiz={quiz} />
          ))}
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState icon={BookOpen} title="No matches" description="Try a different search term." />
        </div>
      )}
    </section>
  );
}
