export type UserRole = "student" | "creator" | "admin";
export type QuizStatus = "draft" | "published" | "archived";

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Question {
  _id?: string;
  id?: string;
  quizId?: string;
  prompt: string;
  options: string[];
}

export interface Quiz {
  _id: string;
  id?: string;
  title: string;
  description?: string;
  creatorId: string | { _id: string; name: string };
  status: QuizStatus;
  tags?: string[];
  questions?: Question[];
  createdAt: string;
  updatedAt: string;
}

export interface QuizResult {
  _id: string;
  quizId: string | Pick<Quiz, "_id" | "title" | "tags">;
  userId: string;
  roomCode: string;
  score: number;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsStats {
  totalQuizzesTaken: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
}

export interface ApiListResponse<T> {
  success: boolean;
  count: number;
  page?: number;
  limit?: number;
  data: T[];
}

export interface ApiDataResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiMessageResponse {
  success: boolean;
  message: string;
}

export interface LoginResponse {
  success: boolean;
  token: string;
  data: User;
}

export interface RegisterResponse {
  success: boolean;
  data: User;
}

export interface GenerationStartResponse {
  success: boolean;
  message: string;
  jobId: string;
}

export interface GenerationJob {
  id: string;
  state: "waiting" | "active" | "completed" | "failed" | "delayed" | "paused" | string;
  progress: number | object;
  failedReason: string | null;
  returnvalue: { success: boolean; count: number } | null;
}

export interface ApiErrorBody {
  success: false;
  message: string;
  stack?: string | null;
}
