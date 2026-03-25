import { Router } from "express";
import { db, usersTable, providersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { hashPassword, comparePassword, generateToken, requireAuth } from "../lib/auth";

const router = Router();

router.post("/register", async (req, res) => {
  const { name, email, password, role, phone, city, language } = req.body;
  if (!name || !email || !password || !role) {
    res.status(400).json({ error: "Bad Request", message: "Missing required fields" });
    return;
  }
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (existing.length > 0) {
    res.status(400).json({ error: "Bad Request", message: "Email already registered" });
    return;
  }
  const passwordHash = await hashPassword(password);
  const [user] = await db.insert(usersTable).values({
    name, email, passwordHash, role, phone, city, language: language || "ar", isVerified: false,
  }).returning();
  if (role === "provider") {
    await db.insert(providersTable).values({
      userId: user.id, category: "general", approvalStatus: "pending", isAvailable: true,
    });
  }
  const token = generateToken(user.id, user.role);
  const { passwordHash: _, ...safeUser } = user;
  res.status(201).json({ token, user: { ...safeUser, isVerified: safeUser.isVerified ?? false } });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "Bad Request", message: "Missing email or password" });
    return;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (!user) {
    res.status(401).json({ error: "Unauthorized", message: "Invalid credentials" });
    return;
  }
  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Unauthorized", message: "Invalid credentials" });
    return;
  }
  const token = generateToken(user.id, user.role);
  const { passwordHash: _, ...safeUser } = user;
  res.json({ token, user: { ...safeUser, isVerified: safeUser.isVerified ?? false } });
});

router.get("/me", requireAuth, async (req, res) => {
  const userId = (req as any).userId;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) {
    res.status(404).json({ error: "Not Found", message: "User not found" });
    return;
  }
  const { passwordHash: _, ...safeUser } = user;
  res.json({ ...safeUser, isVerified: safeUser.isVerified ?? false });
});

export default router;
