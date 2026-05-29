import { AuthCard } from "@/features/auth/auth-card";

export default function SignupPage() {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-7xl items-center px-4 py-12 sm:px-6 lg:px-8">
      <AuthCard mode="signup" />
    </section>
  );
}
