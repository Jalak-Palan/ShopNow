import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connectToDatabase } from "@/lib/db";
import { getAuthenticatedUser, type AuthenticatedUser } from "@/lib/auth/get-user";
import { MongooseUserModel } from "@/models/user";
import mongoose from "mongoose";

export interface SessionUser {
  userId: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
}

/**
 * Resolves the current authenticated user from the HTTP-only JWT cookie and verifies
 * their latest role & presence in MongoDB when connected.
 */
export async function getServerSession(): Promise<SessionUser | null> {
  const tokenUser: AuthenticatedUser | null = await getAuthenticatedUser();
  if (!tokenUser) return null;

  try {
    const { isFallback } = await connectToDatabase();
    if (!isFallback && mongoose.connection.readyState === 1 && mongoose.Types.ObjectId.isValid(tokenUser.userId)) {
      const dbUser = await MongooseUserModel.findById(tokenUser.userId)
        .select("name email role")
        .lean();
      if (!dbUser) return null;
      return {
        userId: String(dbUser._id),
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role === "ADMIN" ? "ADMIN" : "USER",
      };
    }
  } catch {
    // Fall back to verified JWT claims if DB query fails transiently
  }

  return {
    userId: tokenUser.userId,
    name: tokenUser.name || "User",
    email: tokenUser.email || "",
    role: tokenUser.role === "ADMIN" ? "ADMIN" : "USER",
  };
}

export async function getCurrentPathname(fallback = "/"): Promise<string> {
  try {
    const headerStore = await headers();
    return headerStore.get("x-pathname") || fallback;
  } catch {
    return fallback;
  }
}

export async function requireUser(callbackPath?: string): Promise<SessionUser> {
  const session = await getServerSession();
  if (!session) {
    const target = callbackPath || (await getCurrentPathname("/"));
    redirect(`/login?callbackUrl=${encodeURIComponent(target)}`);
  }
  return session;
}

export async function requireAdminOrThrow(): Promise<SessionUser> {
  const session = await getServerSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  if (session.role !== "ADMIN") {
    throw new Error("FORBIDDEN");
  }
  return session;
}
