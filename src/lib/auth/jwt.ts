import { SignJWT, jwtVerify, type JWTPayload } from "jose";

const secret = process.env.JWT_SECRET || "shopnow-super-secret-jwt-key-2026-very-secure-32chars";
const secretKey = new TextEncoder().encode(secret);

export interface TokenPayload extends JWTPayload {
  userId: string;
  name?: string;
  email?: string;
  role?: string;
}

export async function signToken(payload: TokenPayload | string) {
  const claims: TokenPayload = typeof payload === "string" ? { userId: payload } : payload;

  return new SignJWT(claims)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey);
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });

    if (typeof payload.userId !== "string") return null;

    return {
      userId: payload.userId,
      name: payload.name as string | undefined,
      email: payload.email as string | undefined,
      role: (payload.role as string) || "USER",
    };
  } catch {
    return null;
  }
}
