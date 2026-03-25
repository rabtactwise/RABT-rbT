import { Router } from "express";
import { db, notificationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const userId = (req as any).userId;
  const notifications = await db.select().from(notificationsTable).where(eq(notificationsTable.userId, userId));
  res.json(notifications);
});

router.patch("/:id/read", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id);
  const [updated] = await db.update(notificationsTable).set({ isRead: true }).where(eq(notificationsTable.id, id)).returning();
  res.json(updated);
});

export default router;
