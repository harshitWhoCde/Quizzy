"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BarChart3, Trophy } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyScores, useMyStats } from "@/features/analytics/analytics-hooks";
import { formatDate, scoreColor } from "@/lib/utils";
import type { QuizResult } from "@/types/api";

function quizTitle(result: QuizResult) {
  return typeof result.quizId === "object" ? result.quizId.title : "Quiz";
}

export function AnalyticsPage({ title = "Analytics" }: { title?: string }) {
  const statsQuery = useMyStats();
  const scoresQuery = useMyScores();
  const stats = statsQuery.data?.data;
  const scores = scoresQuery.data?.data ?? [];
  const chartData = [...scores]
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    .slice(-10)
    .map((score, index) => ({
      name: `${index + 1}`,
      score: score.score,
      title: quizTitle(score)
    }));

  const loading = statsQuery.isLoading || scoresQuery.isLoading;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Results"
        title={title}
        description="Personal score history from the protected analytics endpoints."
      />

      {loading ? (
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32" />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">Taken</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-black">{stats?.totalQuizzesTaken ?? 0}</CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">Average</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-black">{Math.round(stats?.averageScore ?? 0)}</CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">Highest</CardTitle>
            </CardHeader>
            <CardContent className={`text-3xl font-black ${scoreColor(stats?.highestScore ?? 0)}`}>
              {stats?.highestScore ?? 0}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">Lowest</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-black">{stats?.lowestScore ?? 0}</CardContent>
          </Card>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Recent score trend</CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length ? (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} />
                    <YAxis tickLine={false} axisLine={false} />
                    <Tooltip
                      cursor={{ fill: "rgba(99, 102, 241, 0.08)" }}
                      contentStyle={{ borderRadius: 12, border: "1px solid var(--border)" }}
                      labelFormatter={(_, items) => items?.[0]?.payload?.title ?? "Quiz"}
                    />
                    <Bar dataKey="score" radius={[8, 8, 0, 0]} fill="var(--primary)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState
                icon={BarChart3}
                title="No scores yet"
                description="Scores appear after you play a live room and the backend persists the result."
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Latest attempts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {scores.length ? (
              scores.slice(0, 8).map((result) => (
                <div key={result._id} className="rounded-xl border bg-background/60 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold">{quizTitle(result)}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Room {result.roomCode || "N/A"} · {formatDate(result.createdAt)}
                      </p>
                    </div>
                    <span className={`text-xl font-black ${scoreColor(result.score)}`}>{result.score}</span>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                icon={Trophy}
                title="No attempts"
                description="Join a live room to create your first score record."
              />
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
