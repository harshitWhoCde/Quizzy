import Link from "next/link";
import { BrainCircuit } from "lucide-react";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 font-black">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-blue-500/25">
        <BrainCircuit className="h-5 w-5" />
      </span>
      <span className="text-lg">
        Quizzy<span className="text-primary">Live</span>
      </span>
    </Link>
  );
}
