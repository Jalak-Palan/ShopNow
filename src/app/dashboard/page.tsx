import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function DashboardRedirectPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?callbackUrl=%2Faccount");
  }
  redirect(session.role === "ADMIN" ? "/admin" : "/account");
}
