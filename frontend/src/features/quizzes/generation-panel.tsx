"use client";

import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Bot, Loader2, Sparkles } from "lucide-react";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/lib/api-client";
import { generateQuizSchema } from "@/lib/schemas";
import { quizService } from "@/lib/services";
import { quizKeys, useGenerationJob } from "@/features/quizzes/quiz-hooks";
import type { GenerationJob } from "@/types/api";

type GenerateValues = z.infer<typeof generateQuizSchema>;

function progressValue(progress: GenerationJob["progress"]) {
  if (typeof progress === "number") return Math.max(0, Math.min(100, progress));

  if (progress && typeof progress === "object") {
    const maybeProgress = progress as { percent?: unknown; value?: unknown };
    const numeric = Number(maybeProgress.percent ?? maybeProgress.value ?? 0);
    return Number.isFinite(numeric) ? Math.max(0, Math.min(100, numeric)) : 0;
  }

  return 0;
}

export function GenerationPanel({ quizId }: { quizId: string }) {
  const [jobId, setJobId] = useState<string | null>(null);
  const [notifiedJobState, setNotifiedJobState] = useState("");
  const queryClient = useQueryClient();
  const jobQuery = useGenerationJob(jobId);
  const job = jobQuery.data?.data;
  const form = useForm<GenerateValues>({
    resolver: zodResolver(generateQuizSchema),
    defaultValues: {
      sourceText: "",
      questionCount: 10
    }
  });

  const generate = useMutation({
    mutationFn: (values: GenerateValues) => quizService.generateQuestions(quizId, values),
    onSuccess: (response) => {
      setJobId(response.jobId);
      setNotifiedJobState("");
      toast.success(response.message);
    },
    onError: (error) => toast.error(getApiErrorMessage(error))
  });

  useEffect(() => {
    if (!job || notifiedJobState === `${job.id}:${job.state}`) return;

    if (job.state === "completed") {
      setNotifiedJobState(`${job.id}:${job.state}`);
      queryClient.invalidateQueries({ queryKey: quizKeys.detail(quizId) });
      toast.success(`Generated ${job.returnvalue?.count ?? "new"} questions`);
    }

    if (job.state === "failed") {
      setNotifiedJobState(`${job.id}:${job.state}`);
      toast.error(job.failedReason || "Quiz generation failed");
    }
  }, [job, notifiedJobState, queryClient, quizId]);

  const statusText = useMemo(() => {
    if (!job) return "Idle";
    if (job.state === "completed") return `Completed${job.returnvalue?.count ? `: ${job.returnvalue.count} questions` : ""}`;
    if (job.state === "failed") return job.failedReason || "Failed";
    return `${job.state.charAt(0).toUpperCase()}${job.state.slice(1)}`;
  }, [job]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
            <Bot className="h-5 w-5" />
          </span>
          <div>
            <CardTitle>AI question generation</CardTitle>
            <CardDescription>Runs through the backend BullMQ worker and Gemini integration.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <form className="space-y-4" onSubmit={form.handleSubmit((values) => generate.mutate(values))}>
          <div className="space-y-2">
            <Label htmlFor="sourceText">Source notes</Label>
            <Textarea
              id="sourceText"
              className="min-h-48"
              placeholder="Paste lesson notes, study material, or a transcript."
              {...form.register("sourceText")}
            />
            <p className="text-xs text-destructive">{form.formState.errors.sourceText?.message}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-[180px_1fr] sm:items-end">
            <div className="space-y-2">
              <Label htmlFor="questionCount">Questions</Label>
              <Input id="questionCount" type="number" min={1} max={50} {...form.register("questionCount", { valueAsNumber: true })} />
              <p className="text-xs text-destructive">{form.formState.errors.questionCount?.message}</p>
            </div>
            <Button size="lg" disabled={generate.isPending}>
              {generate.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Generate
            </Button>
          </div>
        </form>

        {jobId ? (
          <div className="rounded-xl border bg-background/60 p-4">
            <div className="mb-3 flex items-center justify-between gap-4 text-sm">
              <span className="font-semibold">Job {jobId}</span>
              <span className="text-muted-foreground">{statusText}</span>
            </div>
            <Progress value={job?.state === "completed" ? 100 : progressValue(job?.progress ?? 0)} />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
