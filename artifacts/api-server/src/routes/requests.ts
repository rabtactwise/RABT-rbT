import { Router } from "express";
import { db, serviceRequestsTable, applicationsTable, usersTable, providersTable } from "@workspace/db";
import { eq, and, ilike } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router = Router();

async function enrichRequest(request: any) {
  const [client] = await db.select({
    id: usersTable.id, name: usersTable.name, email: usersTable.email,
    role: usersTable.role, phone: usersTable.phone, city: usersTable.city,
    avatarUrl: usersTable.avatarUrl, language: usersTable.language,
    isVerified: usersTable.isVerified, createdAt: usersTable.createdAt,
  }).from(usersTable).where(eq(usersTable.id, request.clientId)).limit(1);
  const applications = await db.select().from(applicationsTable).where(eq(applicationsTable.serviceRequestId, request.id));
  return { ...request, client, applications };
}

router.get("/", async (req, res) => {
  const { category, status, city } = req.query as Record<string, string>;
  let conditions: any[] = [];
  if (category) conditions.push(eq(serviceRequestsTable.category, category));
  if (status) conditions.push(eq(serviceRequestsTable.status, status as any));
  if (city) conditions.push(ilike(serviceRequestsTable.city as any, `%${city}%`));
  const requests = conditions.length > 0
    ? await db.select().from(serviceRequestsTable).where(and(...conditions))
    : await db.select().from(serviceRequestsTable);
  const result = await Promise.all(requests.map(enrichRequest));
  res.json(result);
});

router.post("/", requireAuth, async (req, res) => {
  const clientId = (req as any).userId;
  const { category, title, description, city, budget } = req.body;
  const [request] = await db.insert(serviceRequestsTable).values({
    clientId, category, title, description, city, budget, status: "open",
  }).returning();
  const result = await enrichRequest(request);
  res.status(201).json(result);
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [request] = await db.select().from(serviceRequestsTable).where(eq(serviceRequestsTable.id, id)).limit(1);
  if (!request) {
    res.status(404).json({ error: "Not Found", message: "Request not found" });
    return;
  }
  const result = await enrichRequest(request);
  res.json(result);
});

router.post("/:id/apply", requireAuth, async (req, res) => {
  const serviceRequestId = parseInt(req.params.id);
  const providerId = (req as any).userId;
  const { message, proposedPrice } = req.body;
  const [application] = await db.insert(applicationsTable).values({
    serviceRequestId, providerId, message, proposedPrice, status: "pending",
  }).returning();
  res.status(201).json(application);
});

export default router;
