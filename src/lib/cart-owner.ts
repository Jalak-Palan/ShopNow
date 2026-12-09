import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import { getAuthenticatedUser } from "@/lib/auth/get-user";

const CART_COOKIE = "cart-session-id";

export interface CartOwner {
  ownerKey: string;
  userId: string | null;
  guestKey: string | null;
  newSessionId: string | null;
}

export async function resolveCartOwner(createGuestIfMissing = false): Promise<CartOwner> {
  const user = await getAuthenticatedUser();
  const cookieStore = await cookies();
  const existingSession = cookieStore.get(CART_COOKIE)?.value || null;

  if (user) {
    return {
      ownerKey: `user:${user.userId}`,
      userId: user.userId,
      guestKey: existingSession ? `guest:${existingSession}` : null,
      newSessionId: null,
    };
  }

  if (existingSession) {
    return {
      ownerKey: `guest:${existingSession}`,
      userId: null,
      guestKey: null,
      newSessionId: null,
    };
  }

  if (!createGuestIfMissing) {
    return {
      ownerKey: "",
      userId: null,
      guestKey: null,
      newSessionId: null,
    };
  }

  const newSessionId = randomUUID();
  return {
    ownerKey: `guest:${newSessionId}`,
    userId: null,
    guestKey: null,
    newSessionId,
  };
}

export async function attachGuestCookieIfNeeded(newSessionId: string | null) {
  if (!newSessionId) return;
  const cookieStore = await cookies();
  cookieStore.set(CART_COOKIE, newSessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
}
