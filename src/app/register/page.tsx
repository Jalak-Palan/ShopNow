import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/session";
import RegisterForm from "@/components/auth/RegisterForm";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const session = await getServerSession();
  if (session) {
    redirect(session.role === "ADMIN" ? "/admin" : "/");
  }

  return (
    <Suspense
      fallback={
        <div className="auth-page">
          <div className="auth-card">
            <h1>Create Account</h1>
            <p className="auth-subtitle">Loading...</p>
          </div>
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
