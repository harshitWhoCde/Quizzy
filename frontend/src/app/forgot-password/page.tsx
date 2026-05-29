"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { MailWarning } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { forgotPasswordSchema } from "@/lib/schemas";

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" }
  });

  function onSubmit() {
    toast.info("Password reset is not enabled by the current backend.");
  }

  return (
    <section className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-7xl items-center px-4 py-12 sm:px-6 lg:px-8">
      <Card className="mx-auto w-full max-w-md">
        <CardHeader>
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-secondary text-primary">
            <MailWarning className="h-5 w-5" />
          </div>
          <CardTitle>Password reset</CardTitle>
          <CardDescription>
            The backend does not expose a forgot-password endpoint yet, so this screen only validates the email field.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
              <p className="text-xs text-destructive">{form.formState.errors.email?.message}</p>
            </div>
            <Button className="w-full" size="lg">
              Check availability
            </Button>
          </form>
          <Button className="mt-3 w-full" variant="ghost" asChild>
            <Link href="/login">Back to login</Link>
          </Button>
        </CardContent>
      </Card>
    </section>
  );
}
