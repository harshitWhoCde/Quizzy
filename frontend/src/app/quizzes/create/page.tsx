"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { QuizForm } from "@/features/quizzes/quiz-form";
import { useCreateQuiz } from "@/features/quizzes/quiz-hooks";
import { useAuthStore } from "@/stores/auth-store";

export default function CreateQuizPage() {
  const user = useAuthStore((state) => state.user);
  const createQuiz = useCreateQuiz();
  const canCreate = user ? ["creator", "admin"].includes(user.role) : false;

  if (!canCreate) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <EmptyState
          icon={ShieldAlert}
          title="Creator access required"
          description="The backend restricts quiz creation to creator and admin roles. New signups are students by default."
          action={{ label: "Browse quizzes", onClick: () => (window.location.href = "/quizzes") }}
        />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Creator"
        title="Create a quiz"
        description="Start with quiz metadata, then add questions through the background AI generation worker."
        actions={
          <Button variant="outline" asChild>
            <Link href="/quizzes">Cancel</Link>
          </Button>
        }
      />

      <div className="mt-8 space-y-6">
        <Card>
          <CardContent className="pt-6 text-sm text-muted-foreground">
            Draft quizzes can be created and updated by ID, but the current backend does not expose a private owner detail endpoint.
            Publish when you want the public detail page to load the quiz and questions.
          </CardContent>
        </Card>
        <QuizForm
          title="Quiz details"
          description="POST /api/v1/quizzes with title, description, status, and tags."
          submitLabel="Create quiz"
          isPending={createQuiz.isPending}
          onSubmit={(payload) => createQuiz.mutate(payload)}
        />
      </div>
    </section>
  );
}
