"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { BookOpen, Pencil, Radio, ShieldAlert } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuiz } from "@/features/quizzes/quiz-hooks";
import { formatDate } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

export default function QuizDetailPage() {
  const params = useParams<{ id: string }>();
  const quizId = params.id;
  const quiz = useQuiz(quizId);
  const user = useAuthStore((state) => state.user);
  const canHost = user ? ["creator", "admin"].includes(user.role) : false;

  if (quiz.isLoading) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-40" />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      </section>
    );
  }

  if (quiz.isError || !quiz.data?.data) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <EmptyState
          icon={ShieldAlert}
          title="Quiz unavailable"
          description="The public detail endpoint only returns published quizzes."
          action={{ label: "Back to library", onClick: () => (window.location.href = "/quizzes") }}
        />
      </section>
    );
  }

  const currentQuiz = quiz.data.data;
  const creatorName = typeof currentQuiz.creatorId === "object" ? currentQuiz.creatorId.name : "Creator";

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Quiz"
        title={currentQuiz.title}
        description={currentQuiz.description || "No description provided."}
        actions={
          <>
            {canHost ? (
              <Button asChild>
                <Link href={`/live/host/${currentQuiz._id}`}>
                  <Radio className="h-4 w-4" />
                  Host live
                </Link>
              </Button>
            ) : null}
            {canHost ? (
              <Button variant="outline" asChild>
                <Link href={`/quizzes/${currentQuiz._id}/edit`}>
                  <Pencil className="h-4 w-4" />
                  Edit
                </Link>
              </Button>
            ) : null}
          </>
        }
      />

      <div className="mt-6 flex flex-wrap gap-2">
        <Badge className="capitalize">{currentQuiz.status}</Badge>
        <Badge>{currentQuiz.questions?.length ?? 0} questions</Badge>
        <Badge>By {creatorName}</Badge>
        <Badge>Created {formatDate(currentQuiz.createdAt)}</Badge>
      </div>

      {currentQuiz.tags?.length ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {currentQuiz.tags.map((tag) => (
            <Badge key={tag}>{tag}</Badge>
          ))}
        </div>
      ) : null}

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        {currentQuiz.questions?.length ? (
          currentQuiz.questions.map((question, index) => (
            <Card key={question._id ?? question.id ?? index}>
              <CardHeader>
                <CardTitle className="flex items-start gap-3 text-lg">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-sm text-primary">
                    {index + 1}
                  </span>
                  {question.prompt}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-2">
                  {question.options.map((option, optionIndex) => (
                    <div key={`${question._id ?? index}-${optionIndex}`} className="rounded-xl border bg-background/60 px-4 py-3 text-sm">
                      {option}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="lg:col-span-2">
            <EmptyState
              icon={BookOpen}
              title="No questions yet"
              description="Creator accounts can add questions from the edit screen through the AI worker."
            />
          </div>
        )}
      </div>
    </section>
  );
}
