import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);

import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import User from "./models/User.js";

dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), "../.env") });
const { MONGO_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

try {
  if (!MONGO_URI || !ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error("MONGO_URI, ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be set in server/.env");
  }
  if (Buffer.byteLength(ADMIN_PASSWORD, "utf8") < 8 || Buffer.byteLength(ADMIN_PASSWORD, "utf8") > 72) {
    throw new Error("ADMIN_PASSWORD must be between 8 and 72 bytes");
  }

  await mongoose.connect(MONGO_URI);
  const email = ADMIN_EMAIL.trim().toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== "admin") {
      throw new Error("The configured ADMIN_EMAIL belongs to a non-admin user; refusing to change its role");
    }
    console.log("Admin account already exists; no changes made.");
  } else {
    await User.create({
      displayName: ADMIN_NAME.trim(),
      email,
      passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12),
      role: "admin",
    });
    console.log("Admin account created.");
  }
} catch (error) {
  console.error(`Admin seed failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
}
