import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Use a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters")
});

export const signupSchema = loginSchema.extend({
  name: z.string().min(2, "Name is required").max(50, "Name is too long")
});

export const forgotPasswordSchema = z.object({
  email: z.email("Use a valid email address")
});

export const quizFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(100, "Title is too long"),
  description: z.string().max(500, "Description is too long").optional(),
  tags: z.string().optional(),
  status: z.enum(["draft", "published", "archived"])
});

export const generateQuizSchema = z.object({
  sourceText: z.string().min(120, "Paste at least 120 characters of notes"),
  questionCount: z.number().min(1).max(50)
});

export const joinRoomSchema = z.object({
  roomCode: z.string().min(4, "Enter a room code").max(8, "Room code is too long")
});
