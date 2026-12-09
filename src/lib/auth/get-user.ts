import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth/jwt";

export interface AuthenticatedUser {
  userId: string;
  name?: string;
  email?: string;
  role: string;
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth-token")?.value;

  if (!token) return null;

  const payload = await verifyToken(token);
  if (!payload || !payload.userId) return null;

  return {
    userId: payload.userId,
    name: payload.name,
    email: payload.email,
    role: payload.role || "USER",
  };
}

export async function getAuthenticatedUserId(): Promise<string | null> {
  const user = await getAuthenticatedUser();
  return user?.userId ?? null;
}
