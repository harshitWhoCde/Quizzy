"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api-client";
import { quizService } from "@/lib/services";

export const quizKeys = {
  all: ["quizzes"] as const,
  lists: () => [...quizKeys.all, "list"] as const,
  detail: (id: string) => [...quizKeys.all, "detail", id] as const,
  generation: (jobId: string) => [...quizKeys.all, "generation", jobId] as const
};

export function useQuizzes() {
  return useQuery({
    queryKey: quizKeys.lists(),
    queryFn: () => quizService.list({ limit: 50 })
  });
}

export function useQuiz(id: string) {
  return useQuery({
    queryKey: quizKeys.detail(id),
    queryFn: () => quizService.get(id),
    enabled: Boolean(id)
  });
}

export function useCreateQuiz() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: quizService.create,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: quizKeys.all });
      toast.success("Quiz created");
      router.push(`/quizzes/${response.data._id}/edit`);
    },
    onError: (error) => toast.error(getApiErrorMessage(error))
  });
}

export function useUpdateQuiz(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Parameters<typeof quizService.update>[1]) => quizService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: quizKeys.all });
      toast.success("Quiz updated");
    },
    onError: (error) => toast.error(getApiErrorMessage(error))
  });
}

export function useDeleteQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: quizService.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: quizKeys.all });
      toast.success("Quiz deleted");
    },
    onError: (error) => toast.error(getApiErrorMessage(error))
  });
}

export function useGenerationJob(jobId?: string | null) {
  return useQuery({
    queryKey: jobId ? quizKeys.generation(jobId) : [...quizKeys.all, "generation", "none"],
    queryFn: () => quizService.generationJob(jobId as string),
    enabled: Boolean(jobId),
    refetchInterval: (query) => {
      const state = query.state.data?.data.state;
      return state === "completed" || state === "failed" ? false : 1500;
    }
  });
}
