"use client";

import { apiClient } from "@/lib/api-client";
import type {
  AnalyticsStats,
  ApiDataResponse,
  ApiListResponse,
  ApiMessageResponse,
  GenerationJob,
  GenerationStartResponse,
  LoginResponse,
  Quiz,
  QuizResult,
  RegisterResponse
} from "@/types/api";

export const authService = {
  async login(payload: { email: string; password: string }) {
    const { data } = await apiClient.post<LoginResponse>("/auth/login", payload);
    return data;
  },

  async register(payload: { name: string; email: string; password: string }) {
    const { data } = await apiClient.post<RegisterResponse>("/auth/register", payload);
    return data;
  }
};

export const quizService = {
  async list(params?: { page?: number; limit?: number }) {
    const { data } = await apiClient.get<ApiListResponse<Quiz>>("/quizzes", { params });
    return data;
  },

  async get(id: string) {
    const { data } = await apiClient.get<ApiDataResponse<Quiz>>(`/quizzes/${id}`);
    return data;
  },

  async create(payload: {
    title: string;
    description?: string;
    tags?: string[];
    status?: "draft" | "published" | "archived";
  }) {
    const { data } = await apiClient.post<ApiDataResponse<Quiz>>("/quizzes", payload);
    return data;
  },

  async update(id: string, payload: Partial<Pick<Quiz, "title" | "description" | "tags" | "status">>) {
    const { data } = await apiClient.put<ApiDataResponse<Quiz>>(`/quizzes/${id}`, payload);
    return data;
  },

  async remove(id: string) {
    const { data } = await apiClient.delete<ApiMessageResponse>(`/quizzes/${id}`);
    return data;
  },

  async generateQuestions(id: string, payload: { sourceText: string; questionCount: number }) {
    const { data } = await apiClient.post<GenerationStartResponse>(`/quizzes/${id}/generate`, payload);
    return data;
  },

  async generationJob(jobId: string) {
    const { data } = await apiClient.get<ApiDataResponse<GenerationJob>>(`/quizzes/generation-jobs/${jobId}`);
    return data;
  }
};

export const analyticsService = {
  async myScores() {
    const { data } = await apiClient.get<ApiListResponse<QuizResult>>("/analytics/my-scores");
    return data;
  },

  async myStats() {
    const { data } = await apiClient.get<ApiDataResponse<AnalyticsStats>>("/analytics/my-stats");
    return data;
  }
};
