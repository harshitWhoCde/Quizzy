"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api-client";
import { authService } from "@/lib/services";
import { useAuthStore } from "@/stores/auth-store";

export function useLogin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: authService.login,
    onSuccess: (response) => {
      setSession(response.token, response.data);
      toast.success("Welcome back");
      router.push(searchParams.get("next") || "/dashboard");
    },
    onError: (error) => toast.error(getApiErrorMessage(error))
  });
}

export function useSignup() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: async (payload: { name: string; email: string; password: string }) => {
      await authService.register(payload);
      return authService.login({ email: payload.email, password: payload.password });
    },
    onSuccess: (response) => {
      setSession(response.token, response.data);
      toast.success("Account created");
      router.push("/dashboard");
    },
    onError: (error) => toast.error(getApiErrorMessage(error))
  });
}
