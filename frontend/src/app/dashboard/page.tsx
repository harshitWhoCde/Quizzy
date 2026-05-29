"use client";

import Link from "next/link";
import { AlertCircle, BookOpen, GraduationCap, Plus, Radio, Trophy } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyScores, useMyStats } from "@/features/analytics/analytics-hooks";
import { useQuizzes } from "@/features/quizzes/quiz-hooks";
import { QuizCard } from "@/features/quizzes/quiz-card";
import { formatDate, scoreColor } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const quizzes = useQuizzes();
  const stats = useMyStats();
  const scores = useMyScores();
  const canCreate = user ? ["creator", "admin"].includes(user.role) : false;
  const recentScores = scores.data?.data.slice(0, 4) ?? [];

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Workspace"
        title={`Welcome${user?.name ? `, ${user.name}` : ""}`}
        description="Your account session, published quizzes, live-room entry points, and score snapshots."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/live/join">
                <Radio className="h-4 w-4" />
                Join room
              </Link>
            </Button>
            {canCreate ? (
              <Button asChild>
                <Link href="/quizzes/create">
                  <Plus className="h-4 w-4" />
                  Create quiz
                </Link>
              </Button>
            ) : null}
          </>
        }
      />

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Role</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <GraduationCap className="h-6 w-6 text-primary" />
              <span className="text-3xl font-black capitalize">{user?.role ?? "student"}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Quizzes Taken</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-black">
            {stats.isLoading ? <Skeleton className="h-9 w-20" /> : stats.data?.data.totalQuizzesTaken ?? 0}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Best Score</CardTitle>
          </CardHeader>
          <CardContent className={`text-3xl font-black ${scoreColor(stats.data?.data.highestScore ?? 0)}`}>
            {stats.isLoading ? <Skeleton className="h-9 w-20" /> : stats.data?.data.highestScore ?? 0}
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-2xl font-black">Published quizzes</h2>
            <Button variant="ghost" asChild>
              <Link href="/quizzes">View all</Link>
            </Button>
          </div>
          {quizzes.isLoading ? (
            <div className="grid gap-4 md:grid-cols-2">
              <Skeleton className="h-72" />
              <Skeleton className="h-72" />
            </div>
          ) : quizzes.data?.data.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {quizzes.data.data.slice(0, 4).map((quiz) => (
                <QuizCard key={quiz._id} quiz={quiz} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={BookOpen}
              title="No published quizzes"
              description="The public quiz endpoint is empty right now."
            />
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Backend limits</CardTitle>
              <CardDescription>These screens stay inside the current API surface.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div className="flex gap-3 rounded-xl border bg-background/60 p-3">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <p>No private “my quizzes” endpoint exists, so drafts cannot be listed reliably.</p>
              </div>
              <div className="flex gap-3 rounded-xl border bg-background/60 p-3">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <p>New registrations are students by default; creators and admins are assigned in the backend.</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent scores</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentScores.length ? (
                recentScores.map((result) => (
                  <div key={result._id} className="flex items-center justify-between gap-4 rounded-xl border bg-background/60 p-3">
                    <div>
                      <p className="font-semibold">
                        {typeof result.quizId === "object" ? result.quizId.title : "Quiz"}
                      </p>
                      <p className="text-xs text-muted-foreground">{formatDate(result.createdAt)}</p>
                    </div>
                    <Badge className={scoreColor(result.score)}>{result.score}</Badge>
                  </div>
                ))
              ) : (
                <EmptyState
                  icon={Trophy}
                  title="No scores"
                  description="Scores appear here after live games are saved."
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
