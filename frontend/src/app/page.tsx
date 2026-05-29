import Link from "next/link";
import { BarChart3, Bot, PlayCircle, Radio, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const highlights = [
  {
    title: "Published quiz library",
    description: "Browse the public quizzes exposed by the Express API.",
    icon: PlayCircle
  },
  {
    title: "Live rooms",
    description: "Host and join Socket.IO rooms with JWT-authenticated players.",
    icon: Radio
  },
  {
    title: "AI generation",
    description: "Send source notes to the BullMQ Gemini worker and poll job status.",
    icon: Bot
  },
  {
    title: "Personal analytics",
    description: "Review protected score and stats endpoints cached by Redis.",
    icon: BarChart3
  }
];

export default function HomePage() {
  return (
    <>
      <section className="relative isolate overflow-hidden border-b">
        <img
          src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1800&q=80"
          alt=""
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-slate-950/70" />
        <div className="mx-auto flex min-h-[72vh] max-w-7xl items-center px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl text-white">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm font-semibold backdrop-blur">
              <Sparkles className="h-4 w-4" />
              AI-assisted live learning
            </div>
            <h1 className="text-5xl font-black leading-tight md:text-7xl">QuizzyLive</h1>
            <p className="mt-5 max-w-xl text-lg text-slate-200">
              Create quizzes, generate questions from notes, run live rooms, and track learner scores against the real backend services.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="/quizzes">Browse quizzes</Link>
              </Button>
              <Button size="lg" variant="secondary" asChild>
                <Link href="/live/join">Join live room</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {highlights.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title}>
              <CardHeader>
                <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <CardTitle className="text-lg">{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </section>
    </>
  );
}
