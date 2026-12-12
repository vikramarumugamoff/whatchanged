import User from "../models/User.js";
import { verifyAuthToken } from "../auth/authUtils.js";

export async function requireAuth(request, response, next) {
  const token = request.cookies?.auth_token;
  if (!token) {
    return response.status(401).json({ error: "Authentication required" });
  }

  try {
    const payload = verifyAuthToken(token);
    const user = await User.findById(payload.sub);
    if (!user) {
      return response.status(401).json({ error: "Authentication required" });
    }
    request.user = user;
    return next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return response.status(401).json({ error: "Authentication required" });
    }
    return next(error);
  }
}

export function requireAdmin(request, response, next) {
  if (request.user?.role !== "admin") {
    return response.status(403).json({ error: "Administrator access required" });
  }
  return next();
}

export const authCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 8 * 60 * 60 * 1000,
};
