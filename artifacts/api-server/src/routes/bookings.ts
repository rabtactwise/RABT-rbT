import { Router } from "express";
import { db, bookingsTable, usersTable, providersTable } from "@workspace/db";
import { eq, or } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router = Router();

async function enrichBooking(booking: any) {
  const [client] = await db.select({
    id: usersTable.id, name: usersTable.name, email: usersTable.email,
    role: usersTable.role, phone: usersTable.phone, city: usersTable.city,
    avatarUrl: usersTable.avatarUrl, language: usersTable.language,
    isVerified: usersTable.isVerified, createdAt: usersTable.createdAt,
  }).from(usersTable).where(eq(usersTable.id, booking.clientId)).limit(1);
  const [provider] = await db.select().from(providersTable).where(eq(providersTable.id, booking.providerId)).limit(1);
  return { ...booking, client, provider };
}

router.get("/", requireAuth, async (req, res) => {
  const userId = (req as any).userId;
  const userRole = (req as any).userRole;
  let bookings;
  if (userRole === "admin") {
    bookings = await db.select().from(bookingsTable);
  } else if (userRole === "provider") {
    const [provider] = await db.select().from(providersTable).where(eq(providersTable.userId, userId)).limit(1);
    if (!provider) {
      res.json([]);
      return;
    }
    bookings = await db.select().from(bookingsTable).where(eq(bookingsTable.providerId, provider.id));
  } else {
    bookings = await db.select().from(bookingsTable).where(eq(bookingsTable.clientId, userId));
  }
  const result = await Promise.all(bookings.map(enrichBooking));
  res.json(result);
});

router.post("/", requireAuth, async (req, res) => {
  const clientId = (req as any).userId;
  const { providerId, serviceRequestId, scheduledDate, totalPrice, notes } = req.body;
  const [booking] = await db.insert(bookingsTable).values({
    clientId, providerId, serviceRequestId, scheduledDate: new Date(scheduledDate),
    status: "pending", totalPrice, notes,
  }).returning();
  const result = await enrichBooking(booking);
  res.status(201).json(result);
});

router.patch("/:id/status", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id);
  const { status } = req.body;
  const [updated] = await db.update(bookingsTable)
    .set({ status })
    .where(eq(bookingsTable.id, id))
    .returning();

  // When a booking is completed, upgrade provider from "approved" → "verified"
  if (status === "completed" && updated?.providerId) {
    const [provider] = await db.select().from(providersTable)
      .where(eq(providersTable.id, updated.providerId)).limit(1);
    if (provider && provider.approvalStatus === "approved") {
      await db.update(providersTable)
        .set({ approvalStatus: "verified" })
        .where(eq(providersTable.id, updated.providerId));
    }
  }

  const result = await enrichBooking(updated);
  res.json(result);
});

export default router;
