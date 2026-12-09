import { getAuthenticatedUser } from "@/lib/auth/get-user";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return Response.json({ user: null }, { status: 200 });
  }
  return Response.json({ user }, { status: 200 });
}
