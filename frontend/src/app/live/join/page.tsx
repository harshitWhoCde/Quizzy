"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Radio, Send, Trophy, WifiOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { joinRoomSchema } from "@/lib/schemas";
import { cn, scoreColor } from "@/lib/utils";
import { usePlayerRoom } from "@/features/live/live-hooks";

type JoinRoomValues = z.infer<typeof joinRoomSchema>;

export default function JoinLiveRoomPage() {
  const live = usePlayerRoom();
  const form = useForm<JoinRoomValues>({
    resolver: zodResolver(joinRoomSchema),
    defaultValues: { roomCode: "" }
  });

  async function onJoin(values: JoinRoomValues) {
    try {
      await live.joinRoom(values.roomCode);
      toast.success("Joined room");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not join room");
    }
  }

  async function onSubmitAnswer(index: number) {
    try {
      await live.submitAnswer(index);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit answer");
    }
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Live"
        title="Join a room"
        description="Connects to Socket.IO with auth: { token } and submits answers through ACK-backed events."
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[360px_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Room code</CardTitle>
            <CardDescription>
              {live.isConnected ? "Socket connected." : live.lastError || "Connecting to the live server."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={form.handleSubmit(onJoin)}>
              <div className="space-y-2">
                <Label htmlFor="roomCode">Code</Label>
                <Input
                  id="roomCode"
                  className="text-lg font-black uppercase"
                  maxLength={8}
                  {...form.register("roomCode")}
                />
                <p className="text-xs text-destructive">{form.formState.errors.roomCode?.message}</p>
              </div>
              <Button className="w-full" disabled={!live.isConnected || form.formState.isSubmitting}>
                {form.formState.isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Radio className="h-4 w-4" />}
                Join
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle>
                  {live.status === "idle"
                    ? "Waiting for room"
                    : live.status === "waiting"
                      ? "In lobby"
                      : live.status === "finished"
                        ? "Game over"
                        : `Question ${(live.question?.questionIndex ?? 0) + 1}`}
                </CardTitle>
                <CardDescription>
                  {live.roomCode ? `Room ${live.roomCode}` : "Enter a host room code to begin."}
                </CardDescription>
              </div>
              <Badge>{live.isConnected ? "connected" : "offline"}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {!live.isConnected ? (
              <div className="flex min-h-80 flex-col items-center justify-center text-center">
                <WifiOff className="mb-4 h-10 w-10 text-muted-foreground" />
                <p className="font-semibold">Live connection is not ready</p>
                <p className="mt-2 max-w-md text-sm text-muted-foreground">{live.lastError || "Check the backend server."}</p>
              </div>
            ) : live.status === "question" && live.question ? (
              <div>
                <div className="mb-5 rounded-xl border bg-background/60 p-5">
                  <p className="text-lg font-bold">{live.question.prompt}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{live.question.timeLimit}s timer</p>
                </div>
                <div className="grid gap-3">
                  {live.question.options.map((option, index) => (
                    <Button
                      key={option}
                      variant={live.selectedOptionIndex === index ? "secondary" : "outline"}
                      className="h-auto justify-start whitespace-normal px-4 py-4 text-left"
                      disabled={live.selectedOptionIndex !== null}
                      onClick={() => onSubmitAnswer(index)}
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-secondary text-xs font-black text-primary">
                        {index + 1}
                      </span>
                      {option}
                    </Button>
                  ))}
                </div>
              </div>
            ) : live.status === "answered" && live.answerResult ? (
              <div className="flex min-h-80 flex-col items-center justify-center text-center">
                <CheckCircle2 className={cn("mb-4 h-12 w-12", live.answerResult.isCorrect ? "text-emerald-500" : "text-rose-500")} />
                <p className="text-2xl font-black">{live.answerResult.isCorrect ? "Correct" : "Not this time"}</p>
                <p className={`mt-2 text-xl font-black ${scoreColor(live.answerResult.score)}`}>{live.answerResult.score} points</p>
                <p className="mt-3 text-sm text-muted-foreground">Waiting for the host.</p>
              </div>
            ) : live.status === "finished" && live.finalScores ? (
              <div className="space-y-3">
                {Object.entries(live.finalScores).map(([userId, score]) => (
                  <div key={userId} className="flex items-center justify-between gap-4 rounded-xl border bg-background/60 p-4">
                    <span className="font-semibold">{userId}</span>
                    <span className={`text-xl font-black ${scoreColor(score)}`}>{score}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex min-h-80 flex-col items-center justify-center text-center">
                <Trophy className="mb-4 h-10 w-10 text-muted-foreground" />
                <p className="font-semibold">{live.status === "waiting" ? "Joined the lobby" : "No active question"}</p>
                <p className="mt-2 text-sm text-muted-foreground">The host controls when the next question starts.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
