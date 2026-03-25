import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../lib/auth";

const router = Router();

router.get("/admin/users", requireAdmin, async (req, res) => {
  const users = await db.select({
    id: usersTable.id, name: usersTable.name, email: usersTable.email,
    role: usersTable.role, phone: usersTable.phone, city: usersTable.city,
    avatarUrl: usersTable.avatarUrl, language: usersTable.language,
    isVerified: usersTable.isVerified, createdAt: usersTable.createdAt,
  }).from(usersTable);
  res.json(users);
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [user] = await db.select({
    id: usersTable.id, name: usersTable.name, email: usersTable.email,
    role: usersTable.role, phone: usersTable.phone, city: usersTable.city,
    avatarUrl: usersTable.avatarUrl, language: usersTable.language,
    isVerified: usersTable.isVerified, createdAt: usersTable.createdAt,
  }).from(usersTable).where(eq(usersTable.id, id)).limit(1);
  if (!user) {
    res.status(404).json({ error: "Not Found", message: "User not found" });
    return;
  }
  res.json(user);
});

router.patch("/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id);
  const userId = (req as any).userId;
  if (userId !== id && (req as any).userRole !== "admin") {
    res.status(403).json({ error: "Forbidden", message: "Cannot update another user" });
    return;
  }
  const { name, phone, city, avatarUrl, language } = req.body;
  const [updated] = await db.update(usersTable)
    .set({ name, phone, city, avatarUrl, language })
    .where(eq(usersTable.id, id))
    .returning({
      id: usersTable.id, name: usersTable.name, email: usersTable.email,
      role: usersTable.role, phone: usersTable.phone, city: usersTable.city,
      avatarUrl: usersTable.avatarUrl, language: usersTable.language,
      isVerified: usersTable.isVerified, createdAt: usersTable.createdAt,
    });
  res.json(updated);
});

export default router;
