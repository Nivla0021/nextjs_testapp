import jwt, { JwtPayload } from "jsonwebtoken";

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in environment variables.");
}

const SECRET: string = process.env.JWT_SECRET;

export interface AuthTokenPayload extends JwtPayload {
  userId: string;
  email: string;
}

export function createToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, SECRET, {
    expiresIn: "7d",
  });
}

export function verifyToken(token: string): AuthTokenPayload | null {
  try {
    const decoded = jwt.verify(token, SECRET);

    // jwt.verify returns: string | JwtPayload
    if (typeof decoded === "object" && decoded !== null) {
      if ("userId" in decoded && "email" in decoded) {
        return decoded as AuthTokenPayload;
      }
    }

    return null;
  } catch {
    return null;
  }
}
