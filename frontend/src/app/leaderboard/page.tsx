"use client";

import { Medal, Trophy } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyScores } from "@/features/analytics/analytics-hooks";
import { formatDate, scoreColor } from "@/lib/utils";

export default function LeaderboardPage() {
  const scores = useMyScores();
  const ranked = [...(scores.data?.data ?? [])].sort((a, b) => b.score - a.score);

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Leaderboard"
        title="Personal leaderboard"
        description="No global leaderboard endpoint exists, so this ranks only your saved quiz results."
      />

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Top attempts</CardTitle>
          <CardDescription>Derived from GET /api/v1/analytics/my-scores.</CardDescription>
        </CardHeader>
        <CardContent>
          {scores.isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-20" />
              ))}
            </div>
          ) : ranked.length ? (
            <div className="space-y-3">
              {ranked.map((result, index) => (
                <div key={result._id} className="flex items-center justify-between gap-4 rounded-xl border bg-background/60 p-4">
                  <div className="flex items-center gap-4">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary font-black text-primary">
                      {index === 0 ? <Trophy className="h-5 w-5" /> : index + 1}
                    </span>
                    <div>
                      <p className="font-semibold">{typeof result.quizId === "object" ? result.quizId.title : "Quiz"}</p>
                      <p className="text-xs text-muted-foreground">
                        Room {result.roomCode || "N/A"} · {formatDate(result.createdAt)}
                      </p>
                    </div>
                  </div>
                  <Badge className={scoreColor(result.score)}>{result.score}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Medal}
              title="No leaderboard data"
              description="Play a live quiz to create a score entry."
            />
          )}
        </CardContent>
      </Card>
    </section>
  );
}
