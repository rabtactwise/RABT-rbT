import { Router } from "express";
import { db, providersTable, usersTable } from "@workspace/db";
import { eq, and, ilike, or } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../lib/auth";

const router = Router();

async function buildProviderWithUser(provider: any) {
  const [user] = await db.select({
    id: usersTable.id, name: usersTable.name, email: usersTable.email,
    role: usersTable.role, phone: usersTable.phone, city: usersTable.city,
    avatarUrl: usersTable.avatarUrl, language: usersTable.language,
    isVerified: usersTable.isVerified, createdAt: usersTable.createdAt,
  }).from(usersTable).where(eq(usersTable.id, provider.userId)).limit(1);
  return { ...provider, user };
}

router.get("/", async (req, res) => {
  const { category, city, search } = req.query as Record<string, string>;
  // Show both approved and verified providers publicly
  let conditions: any[] = [
    or(eq(providersTable.approvalStatus, "approved"), eq(providersTable.approvalStatus, "verified"))!
  ];
  if (category) conditions.push(eq(providersTable.category, category));
  if (city) conditions.push(ilike(providersTable.city as any, `%${city}%`));
  const providers = await db.select().from(providersTable).where(and(...conditions));
  const result = await Promise.all(providers.map(buildProviderWithUser));
  const filtered = search
    ? result.filter(p => p.user?.name?.toLowerCase().includes(search.toLowerCase()) || p.bio?.toLowerCase().includes(search.toLowerCase()))
    : result;
  res.json(filtered);
});

// Admin: get all providers with any status
router.get("/admin/all", requireAdmin, async (req, res) => {
  const { status } = req.query as Record<string, string>;
  const providers = status
    ? await db.select().from(providersTable).where(eq(providersTable.approvalStatus, status as any))
    : await db.select().from(providersTable);
  const result = await Promise.all(providers.map(buildProviderWithUser));
  res.json(result);
});

// Admin: get pending providers
router.get("/admin/pending", requireAdmin, async (req, res) => {
  const providers = await db.select().from(providersTable).where(eq(providersTable.approvalStatus, "pending"));
  const result = await Promise.all(providers.map(buildProviderWithUser));
  res.json(result);
});

router.patch("/admin/:id/approve", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id);
  const { status } = req.body;
  const [updated] = await db.update(providersTable)
    .set({ approvalStatus: status })
    .where(eq(providersTable.id, id))
    .returning();
  const result = await buildProviderWithUser(updated);
  res.json(result);
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [provider] = await db.select().from(providersTable).where(eq(providersTable.id, id)).limit(1);
  if (!provider) {
    res.status(404).json({ error: "Not Found", message: "Provider not found" });
    return;
  }
  const result = await buildProviderWithUser(provider);
  res.json(result);
});

router.put("/:id/profile", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id);
  const { category, skills, experienceYears, bio, bioAr, city, pricePerHour, portfolioImages, certificationUrl, isAvailable } = req.body;
  const [updated] = await db.update(providersTable)
    .set({ category, skills, experienceYears, bio, bioAr, city, pricePerHour, portfolioImages, certificationUrl, isAvailable })
    .where(eq(providersTable.id, id))
    .returning();
  const result = await buildProviderWithUser(updated);
  res.json(result);
});

export default router;
