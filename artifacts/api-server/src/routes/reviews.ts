import { Router } from "express";
import { db, reviewsTable, usersTable, providersTable } from "@workspace/db";
import { eq, avg } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router = Router();

router.get("/provider/:providerId", async (req, res) => {
  const providerId = parseInt(req.params.providerId);
  const reviews = await db.select().from(reviewsTable).where(eq(reviewsTable.providerId, providerId));
  const enriched = await Promise.all(reviews.map(async (r) => {
    const [client] = await db.select({
      id: usersTable.id, name: usersTable.name, email: usersTable.email,
      role: usersTable.role, phone: usersTable.phone, city: usersTable.city,
      avatarUrl: usersTable.avatarUrl, language: usersTable.language,
      isVerified: usersTable.isVerified, createdAt: usersTable.createdAt,
    }).from(usersTable).where(eq(usersTable.id, r.clientId)).limit(1);
    return { ...r, client };
  }));
  res.json(enriched);
});

router.post("/", requireAuth, async (req, res) => {
  const clientId = (req as any).userId;
  const { bookingId, providerId, rating, comment } = req.body;
  const [review] = await db.insert(reviewsTable).values({
    bookingId, clientId, providerId, rating, comment,
  }).returning();
  const allReviews = await db.select({ rating: reviewsTable.rating }).from(reviewsTable).where(eq(reviewsTable.providerId, providerId));
  const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
  await db.update(providersTable).set({ rating: avgRating, reviewCount: allReviews.length }).where(eq(providersTable.id, providerId));
  res.status(201).json(review);
});

export default router;
