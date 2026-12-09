import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/session";
import { ensureSeeded } from "@/lib/seed";
import LoginForm from "@/components/auth/LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; from?: string }>;
}) {
  await ensureSeeded();
  const session = await getServerSession();
  if (session) {
    const params = await searchParams;
    const raw = params.callbackUrl || params.from;
    const target =
      raw && raw.startsWith("/")
        ? raw
        : session.role === "ADMIN"
          ? "/admin"
          : "/";
    redirect(target);
  }

  return (
    <Suspense
      fallback={
        <div className="auth-page">
          <div className="auth-card">
            <h1>Log In</h1>
            <p className="auth-subtitle">Loading...</p>
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
