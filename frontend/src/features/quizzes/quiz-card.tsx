"use client";

import Link from "next/link";
import { BookOpen, CalendarDays, Tags, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { Quiz } from "@/types/api";

function creatorName(quiz: Quiz) {
  return typeof quiz.creatorId === "object" ? quiz.creatorId.name : "Creator";
}

export function QuizCard({ quiz }: { quiz: Quiz }) {
  const questionCount = quiz.questions?.length;

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="pb-4">
        <div className="mb-3 flex flex-wrap gap-2">
          <Badge className="capitalize">{quiz.status}</Badge>
          {questionCount !== undefined ? <Badge>{questionCount} questions</Badge> : null}
        </div>
        <CardTitle className="line-clamp-2 text-lg">{quiz.title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between gap-5">
        <p className="line-clamp-3 text-sm text-muted-foreground">
          {quiz.description || "No description provided."}
        </p>

        <div className="space-y-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <UserRound className="h-4 w-4 text-primary" />
            <span>{creatorName(quiz)}</span>
          </div>
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-primary" />
            <span>{formatDate(quiz.createdAt)}</span>
          </div>
          {quiz.tags?.length ? (
            <div className="flex items-start gap-2">
              <Tags className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span className="line-clamp-2">{quiz.tags.join(", ")}</span>
            </div>
          ) : null}
        </div>

        <Button asChild className="w-full">
          <Link href={`/quizzes/${quiz._id}`}>
            <BookOpen className="h-4 w-4" />
            Open quiz
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
