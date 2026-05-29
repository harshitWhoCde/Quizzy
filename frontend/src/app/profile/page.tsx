"use client";

import Link from "next/link";
import { Mail, Shield, UserRound } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { initials } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Account"
        title="Profile"
        description="The frontend uses the user object returned by login because the backend does not expose /auth/me."
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card>
          <CardContent className="flex flex-col items-center pt-8 text-center">
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-primary text-3xl font-black text-primary-foreground">
              {initials(user?.name)}
            </span>
            <h2 className="mt-4 text-2xl font-black">{user?.name ?? "Signed in user"}</h2>
            <Badge className="mt-3 capitalize">{user?.role ?? "student"}</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Session details</CardTitle>
            <CardDescription>JWT is persisted in Zustand storage and mirrored to the quizzy_token cookie for middleware.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl border bg-background/60 p-4">
              <UserRound className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Name</p>
                <p className="font-semibold">{user?.name ?? "Unavailable"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border bg-background/60 p-4">
              <Mail className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Email</p>
                <p className="font-semibold">{user?.email ?? "Unavailable"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border bg-background/60 p-4">
              <Shield className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Role</p>
                <p className="font-semibold capitalize">{user?.role ?? "student"}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" asChild>
                <Link href="/dashboard">Dashboard</Link>
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  logout();
                  window.location.href = "/";
                }}
              >
                Log out
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
