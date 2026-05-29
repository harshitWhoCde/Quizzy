"use client";

import Link from "next/link";
import { Database, Radio, ShieldAlert, Sparkles } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuthStore } from "@/stores/auth-store";

const adminItems = [
  {
    title: "MongoDB content",
    description: "Quizzes and questions stay in the existing Mongoose models.",
    icon: Database
  },
  {
    title: "Live rooms",
    description: "Socket.IO rooms continue using the backend RoomManager.",
    icon: Radio
  },
  {
    title: "AI worker",
    description: "Generation stays asynchronous through BullMQ and Gemini.",
    icon: Sparkles
  }
];

export default function AdminPage() {
  const user = useAuthStore((state) => state.user);

  if (user?.role !== "admin") {
    return (
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <EmptyState
          icon={ShieldAlert}
          title="Admin access required"
          description="There is no frontend-only bypass for admin routes."
          action={{ label: "Dashboard", onClick: () => (window.location.href = "/dashboard") }}
        />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Admin"
        title="System overview"
        description="The backend does not expose admin user-management endpoints yet, so this page stays read-only."
        actions={
          <Button asChild>
            <Link href="/quizzes/create">Create quiz</Link>
          </Button>
        }
      />

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {adminItems.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title}>
              <CardHeader>
                <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <CardTitle>{item.title}</CardTitle>
                <CardDescription>{item.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full" asChild>
                  <Link href={item.title === "Live rooms" ? "/quizzes" : "/dashboard"}>Open</Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
