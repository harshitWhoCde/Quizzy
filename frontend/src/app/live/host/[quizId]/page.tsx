"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Copy, Loader2, Play, Radio, ShieldAlert, Users } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useHostRoom } from "@/features/live/live-hooks";
import { useQuiz } from "@/features/quizzes/quiz-hooks";
import { scoreColor } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

export default function HostLiveRoomPage() {
  const params = useParams<{ quizId: string }>();
  const quizId = params.quizId;
  const quiz = useQuiz(quizId);
  const live = useHostRoom();
  const user = useAuthStore((state) => state.user);
  const canHost = user ? ["creator", "admin"].includes(user.role) : false;

  async function createRoom() {
    try {
      const code = await live.createRoom(quizId);
      toast.success(`Room ${code} created`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create room");
    }
  }

  async function nextQuestion() {
    try {
      await live.nextQuestion();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not advance room");
    }
  }

  if (!canHost) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <EmptyState
          icon={ShieldAlert}
          title="Creator access required"
          description="Socket create_room is restricted to creator and admin users."
          action={{ label: "Back to quizzes", onClick: () => (window.location.href = "/quizzes") }}
        />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Host"
        title={quiz.data?.data.title ?? "Live room"}
        description={
          quiz.isError
            ? "The quiz detail endpoint may not return drafts, but the socket host event can still validate owner access by ID."
            : "Create a room, share the code, and advance questions for connected players."
        }
        actions={
          <Button variant="outline" asChild>
            <Link href={`/quizzes/${quizId}`}>Quiz detail</Link>
          </Button>
        }
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[360px_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Room control</CardTitle>
            <CardDescription>
              {live.isConnected ? "Socket connected." : live.lastError || "Connecting to the live server."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {quiz.isLoading ? <Skeleton className="h-24" /> : null}
            <Button className="w-full" disabled={!live.isConnected || Boolean(live.roomCode)} onClick={createRoom}>
              {live.isConnected ? <Radio className="h-4 w-4" /> : <Loader2 className="h-4 w-4 animate-spin" />}
              Create room
            </Button>

            {live.roomCode ? (
              <div className="rounded-xl border bg-background/60 p-4 text-center">
                <p className="text-xs font-semibold uppercase text-muted-foreground">Room code</p>
                <p className="mt-2 text-4xl font-black">{live.roomCode}</p>
                <Button
                  className="mt-4 w-full"
                  variant="outline"
                  onClick={() => {
                    navigator.clipboard.writeText(live.roomCode);
                    toast.success("Room code copied");
                  }}
                >
                  <Copy className="h-4 w-4" />
                  Copy
                </Button>
              </div>
            ) : null}

            <Button className="w-full" size="lg" disabled={!live.roomCode || live.status === "finished"} onClick={nextQuestion}>
              <Play className="h-4 w-4" />
              {live.status === "idle" || live.status === "lobby" ? "Start question" : "Next question"}
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle>
                    {live.status === "finished"
                      ? "Final scores"
                      : live.question
                        ? `Question ${live.question.questionIndex + 1}`
                        : "Lobby"}
                  </CardTitle>
                  <CardDescription>
                    {live.question?.prompt ?? "Players appear here after they join."}
                  </CardDescription>
                </div>
                <Badge>{live.status}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              {live.question ? (
                <div className="space-y-4">
                  <div className="grid gap-2">
                    {live.question.options.map((option, index) => (
                      <div key={option} className="rounded-xl border bg-background/60 px-4 py-3 text-sm">
                        <span className="mr-2 font-black text-primary">{index + 1}.</span>
                        {option}
                      </div>
                    ))}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border bg-background/60 p-4">
                      <p className="text-xs text-muted-foreground">Answers</p>
                      <p className="text-2xl font-black">{live.answerSummary.total}</p>
                    </div>
                    <div className="rounded-xl border bg-background/60 p-4">
                      <p className="text-xs text-muted-foreground">Correct</p>
                      <p className="text-2xl font-black text-emerald-500">{live.answerSummary.correct}</p>
                    </div>
                    <div className="rounded-xl border bg-background/60 p-4">
                      <p className="text-xs text-muted-foreground">Incorrect</p>
                      <p className="text-2xl font-black text-rose-500">{live.answerSummary.incorrect}</p>
                    </div>
                  </div>
                </div>
              ) : live.finalScores ? (
                <div className="space-y-3">
                  {Object.entries(live.finalScores).map(([userId, score]) => (
                    <div key={userId} className="flex items-center justify-between gap-4 rounded-xl border bg-background/60 p-4">
                      <span className="font-semibold">{userId}</span>
                      <span className={`text-xl font-black ${scoreColor(score)}`}>{score}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex min-h-64 flex-col items-center justify-center text-center">
                  <Users className="mb-4 h-10 w-10 text-muted-foreground" />
                  <p className="font-semibold">{live.roomCode ? "Waiting for players" : "Create a room first"}</p>
                  <p className="mt-2 text-sm text-muted-foreground">The backend emits player_joined to the host room.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Players</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {live.players.length ? (
                live.players.map((player) => (
                  <div key={player.userId} className="rounded-xl border bg-background/60 p-4">
                    <p className="font-semibold">{player.name}</p>
                    <p className="text-xs text-muted-foreground">{player.userId}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No players have joined yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
