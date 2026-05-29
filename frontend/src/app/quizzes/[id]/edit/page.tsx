"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AlertCircle, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { GenerationPanel } from "@/features/quizzes/generation-panel";
import { QuizForm } from "@/features/quizzes/quiz-form";
import { useDeleteQuiz, useQuiz, useUpdateQuiz } from "@/features/quizzes/quiz-hooks";

export default function EditQuizPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const quizId = params.id;
  const quiz = useQuiz(quizId);
  const updateQuiz = useUpdateQuiz(quizId);
  const deleteQuiz = useDeleteQuiz();
  const currentQuiz = quiz.data?.data ?? null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Creator"
        title={currentQuiz?.title ? `Edit ${currentQuiz.title}` : "Edit quiz"}
        description="Update metadata, publish status, and launch Gemini-backed question generation."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href={currentQuiz ? `/quizzes/${quizId}` : "/quizzes"}>Back</Link>
            </Button>
            <Button
              variant="destructive"
              disabled={deleteQuiz.isPending}
              onClick={() => deleteQuiz.mutate(quizId, { onSuccess: () => router.push("/quizzes") })}
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </>
        }
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_420px]">
        <div className="space-y-6">
          {quiz.isLoading ? <Skeleton className="h-96" /> : null}
          {quiz.isError ? (
            <Card>
              <CardContent className="flex gap-3 pt-6 text-sm text-muted-foreground">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <p>
                  The public GET endpoint could not load this quiz. If it is a draft or archived quiz, you can still submit updates
                  and generate questions by ID because those protected endpoints exist.
                </p>
              </CardContent>
            </Card>
          ) : null}
          <QuizForm
            title="Quiz metadata"
            description="PUT /api/v1/quizzes/:id with creator/admin ownership checks."
            initialQuiz={currentQuiz}
            submitLabel="Save changes"
            isPending={updateQuiz.isPending}
            onSubmit={(payload) => updateQuiz.mutate(payload)}
          />
        </div>

        <GenerationPanel quizId={quizId} />
      </div>
    </section>
  );
}
