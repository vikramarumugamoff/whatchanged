import { Router } from "express";
import bcrypt from "bcryptjs";
import { rateLimit } from "express-rate-limit";
import User from "../models/User.js";
import { createAuthToken, publicUser, registrationFields, validatePassword } from "../auth/authUtils.js";
import { authCookieOptions, requireAuth } from "../middleware/auth.js";

const router = Router();
const dummyPasswordHash = bcrypt.hash("nonexistent-account-password", 12);
const registerRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
});
const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/register", registerRateLimit, async (request, response, next) => {
  try {
    const { displayName, email, password } = registrationFields(request.body);
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ displayName, email, passwordHash, role: "user" });
    const token = createAuthToken(user);
    return response
      .cookie("auth_token", token, authCookieOptions)
      .status(201)
      .json({ user: publicUser(user) });
  } catch (error) {
    if (error instanceof TypeError) {
      return response.status(400).json({ error: error.message });
    }
    return next(error);
  }
});

router.post("/login", loginRateLimit, async (request, response, next) => {
  try {
    const email = typeof request.body?.email === "string" ? request.body.email.trim().toLowerCase() : "";
    const password = typeof request.body?.password === "string" ? request.body.password : "";
    if (!email || !password) {
      return response.status(400).json({ error: "Email and password are required" });
    }
    validatePassword(password);

    const user = await User.findOne({ email }).select("+passwordHash");
    const storedHash = user?.passwordHash ?? await dummyPasswordHash;
    const validPassword = await bcrypt.compare(password, storedHash);
    if (!user || !validPassword) {
      return response.status(401).json({ error: "Invalid email or password" });
    }

    const token = createAuthToken(user);
    return response.cookie("auth_token", token, authCookieOptions).json({ user: publicUser(user) });
  } catch (error) {
    if (error instanceof TypeError) {
      return response.status(400).json({ error: error.message });
    }
    return next(error);
  }
});

router.post("/logout", (_request, response) => {
  const { maxAge: _maxAge, ...clearOptions } = authCookieOptions;
  return response.clearCookie("auth_token", clearOptions).status(204).end();
});

router.get("/me", requireAuth, (request, response) => {
  response.json({ user: publicUser(request.user) });
});

export default router;
