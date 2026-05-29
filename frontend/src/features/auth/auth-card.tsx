"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema, signupSchema } from "@/lib/schemas";
import { useLogin, useSignup } from "@/features/auth/auth-hooks";

type Mode = "login" | "signup";
type AuthFormValues = {
  name?: string;
  email: string;
  password: string;
};

export function AuthCard({ mode }: { mode: Mode }) {
  const isSignup = mode === "signup";
  const schema = isSignup ? signupSchema : loginSchema;
  const login = useLogin();
  const signup = useSignup();
  const form = useForm<AuthFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "" }
  });

  const isPending = isSignup ? signup.isPending : login.isPending;

  function onSubmit(values: AuthFormValues) {
    if (isSignup) {
      signup.mutate({ name: values.name ?? "", email: values.email, password: values.password });
      return;
    }

    login.mutate({ email: values.email, password: values.password });
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>{isSignup ? "Create your workspace" : "Log in to QuizzyLive"}</CardTitle>
        <CardDescription>
          {isSignup
            ? "Registration creates a student account. Creator/admin roles are controlled by the backend."
            : "Use the JWT-backed account from the Express API."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          {isSignup ? (
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" autoComplete="name" {...form.register("name" as never)} />
              <p className="text-xs text-destructive">{form.formState.errors.name?.message}</p>
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" {...form.register("email" as never)} />
            <p className="text-xs text-destructive">{form.formState.errors.email?.message}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" autoComplete={isSignup ? "new-password" : "current-password"} {...form.register("password" as never)} />
            <p className="text-xs text-destructive">{form.formState.errors.password?.message}</p>
          </div>

          <Button className="w-full" size="lg" disabled={isPending}>
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {isSignup ? "Create account" : "Log in"}
          </Button>
        </form>

        <div className="mt-5 flex items-center justify-between text-sm text-muted-foreground">
          <Link className="hover:text-foreground" href="/forgot-password">Forgot password?</Link>
          <Link className="font-semibold text-primary" href={isSignup ? "/login" : "/signup"}>
            {isSignup ? "Have an account?" : "New here?"}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
