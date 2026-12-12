import jwt from "jsonwebtoken";

export function validatePassword(password) {
  const passwordBytes = Buffer.byteLength(password, "utf8");
  if (passwordBytes < 8 || passwordBytes > 72) {
    throw new TypeError("Password must be between 8 and 72 bytes");
  }
  return password;
}

export function registrationFields(body = {}) {
  const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!displayName || displayName.length > 100) {
    throw new TypeError("displayName must be between 1 and 100 characters");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    throw new TypeError("A valid email is required");
  }
  validatePassword(password);
  return { displayName, email, password };
}

export function publicUser(user) {
  return {
    id: String(user._id ?? user.id),
    displayName: user.displayName,
    email: user.email,
    role: user.role,
  };
}

export function createAuthToken(user, secret = process.env.JWT_SECRET) {
  if (!secret || secret.length < 32) throw new Error("JWT_SECRET must be at least 32 characters");
  return jwt.sign({ sub: String(user._id ?? user.id) }, secret, { expiresIn: "8h" });
}

export function verifyAuthToken(token, secret = process.env.JWT_SECRET) {
  if (!secret || secret.length < 32) throw new Error("JWT_SECRET must be at least 32 characters");
  return jwt.verify(token, secret);
}
