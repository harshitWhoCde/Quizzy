"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { quizFormSchema } from "@/lib/schemas";
import type { Quiz, QuizStatus } from "@/types/api";

type QuizFormValues = z.infer<typeof quizFormSchema>;

export interface QuizFormPayload {
  title: string;
  description?: string;
  tags: string[];
  status: QuizStatus;
}

export function QuizForm({
  title,
  description,
  initialQuiz,
  submitLabel,
  isPending,
  onSubmit
}: {
  title: string;
  description: string;
  initialQuiz?: Quiz | null;
  submitLabel: string;
  isPending?: boolean;
  onSubmit: (payload: QuizFormPayload) => void;
}) {
  const form = useForm<QuizFormValues>({
    resolver: zodResolver(quizFormSchema),
    defaultValues: {
      title: initialQuiz?.title ?? "",
      description: initialQuiz?.description ?? "",
      tags: initialQuiz?.tags?.join(", ") ?? "",
      status: initialQuiz?.status ?? "draft"
    }
  });

  useEffect(() => {
    form.reset({
      title: initialQuiz?.title ?? "",
      description: initialQuiz?.description ?? "",
      tags: initialQuiz?.tags?.join(", ") ?? "",
      status: initialQuiz?.status ?? "draft"
    });
  }, [form, initialQuiz]);

  function handleSubmit(values: QuizFormValues) {
    onSubmit({
      title: values.title.trim(),
      description: values.description?.trim() || undefined,
      tags: values.tags
        ? values.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
        : [],
      status: values.status
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" onSubmit={form.handleSubmit(handleSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" placeholder="Cell biology sprint" {...form.register("title")} />
            <p className="text-xs text-destructive">{form.formState.errors.title?.message}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="A short summary learners will see before they join."
              {...form.register("description")}
            />
            <p className="text-xs text-destructive">{form.formState.errors.description?.message}</p>
          </div>

          <div className="grid gap-5 md:grid-cols-[1fr_220px]">
            <div className="space-y-2">
              <Label htmlFor="tags">Tags</Label>
              <Input id="tags" placeholder="biology, exam prep, grade 10" {...form.register("tags")} />
              <p className="text-xs text-muted-foreground">Separate tags with commas.</p>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={form.watch("status")}
                onValueChange={(value) =>
                  form.setValue("status", value as QuizStatus, { shouldDirty: true, shouldValidate: true })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button size="lg" disabled={isPending}>
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {submitLabel}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
