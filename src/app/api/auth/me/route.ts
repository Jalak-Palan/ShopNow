import { getServerSession } from "@/lib/auth/session";

export async function GET() {
  const user = await getServerSession();
  if (!user) {
    return Response.json({ user: null }, { status: 200 });
  }
  return Response.json({ user }, { status: 200 });
}
