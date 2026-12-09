import { redirect } from "next/navigation";
import { getCurrentPathname, getServerSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  if (!session) {
    const pathname = await getCurrentPathname("/account");
    redirect(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
  }

  return <>{children}</>;
}
