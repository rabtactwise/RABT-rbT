import { Router } from "express";
import { db, categorySuggestionsTable } from "@workspace/db";
import { requireAuth } from "../lib/auth";
import { eq } from "drizzle-orm";

const router = Router();

export const categories = [
  { id: "electricity",   nameEn: "Electricity",                  nameAr: "الكهرباء",                     icon: "⚡", description: "Electrical installations and repairs",    descriptionAr: "التركيبات والإصلاحات الكهربائية" },
  { id: "plumbing",      nameEn: "Plumbing",                     nameAr: "السباكة",                       icon: "🔧", description: "Plumbing and water systems",               descriptionAr: "السباكة وأنظمة المياه" },
  { id: "surveillance",  nameEn: "Surveillance Systems",          nameAr: "أنظمة المراقبة",               icon: "📷", description: "CCTV and security systems",                descriptionAr: "كاميرات المراقبة وأنظمة الأمن" },
  { id: "landscaping",   nameEn: "Landscaping & Gardens",        nameAr: "تنسيق الحدائق",                icon: "🌿", description: "Garden design and outdoor services",       descriptionAr: "تصميم الحدائق والخدمات الخارجية" },
  { id: "architecture",  nameEn: "Architectural Design",         nameAr: "تصميم خرائط معمارية",          icon: "📐", description: "Architectural plans and design",           descriptionAr: "التصميم المعماري والخرائط" },
  { id: "graphic",       nameEn: "Graphic Design & Photoshop",   nameAr: "تصميم جرافيك وفوتوشوب",       icon: "🎨", description: "Graphic design and visual content",       descriptionAr: "التصميم الجرافيكي والمحتوى المرئي" },
  { id: "construction",  nameEn: "Buildings & Construction",     nameAr: "المباني والبناء",              icon: "🏗️", description: "Building and construction services",       descriptionAr: "خدمات البناء والإنشاء" },
  { id: "plastering",    nameEn: "Plastering",                   nameAr: "البياض",                        icon: "🪣", description: "Interior and exterior plastering",        descriptionAr: "البياض الداخلي والخارجي" },
  { id: "painting",      nameEn: "Painting",                     nameAr: "النقاشة",                       icon: "🖌️", description: "Interior and exterior painting",          descriptionAr: "دهان الجدران والأسقف" },
  { id: "decor",         nameEn: "Decoration & Interior Design", nameAr: "الديكور",                       icon: "🛋️", description: "Interior decoration and design",          descriptionAr: "الديكور والتصميم الداخلي" },
  { id: "doors_windows", nameEn: "Doors & Windows Installation", nameAr: "تركيب أبواب وشبابيك",         icon: "🚪", description: "Installation and repair of doors, windows", descriptionAr: "تركيب وإصلاح الأبواب والشبابيك" },
  { id: "cleaning",      nameEn: "Cleaning Services",            nameAr: "النظافة",                       icon: "🧹", description: "Home and office cleaning",                descriptionAr: "تنظيف المنازل والمكاتب" },
  { id: "other",         nameEn: "Other",                        nameAr: "أخرى",                          icon: "➕", description: "Other services not listed above",         descriptionAr: "خدمات أخرى غير مدرجة" },
];

router.get("/categories", async (_req, res) => {
  const approved = await db
    .select()
    .from(categorySuggestionsTable)
    .where(eq(categorySuggestionsTable.status, "approved"));

  const approvedCats = approved.map((s) => ({
    id: `suggestion_${s.id}`,
    nameEn: s.nameEn || s.nameAr,
    nameAr: s.nameAr,
    icon: "✨",
    description: s.nameEn || s.nameAr,
    descriptionAr: s.nameAr,
  }));

  res.json([...categories, ...approvedCats]);
});

router.post("/suggest", requireAuth, async (req: any, res) => {
  const { nameAr, nameEn } = req.body;
  if (!nameAr || typeof nameAr !== "string" || nameAr.trim().length < 2) {
    return res.status(400).json({ error: "يرجى إدخال اسم الخدمة بالعربية" });
  }
  const [row] = await db
    .insert(categorySuggestionsTable)
    .values({ nameAr: nameAr.trim(), nameEn: nameEn?.trim() || null, userId: req.user.id })
    .returning();
  res.json(row);
});

router.get("/suggestions", requireAuth, async (req: any, res) => {
  if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
  const rows = await db.select().from(categorySuggestionsTable).orderBy(categorySuggestionsTable.createdAt);
  res.json(rows);
});

router.patch("/suggestions/:id", requireAuth, async (req: any, res) => {
  if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
  const id = parseInt(req.params.id);
  const { status } = req.body;
  if (!["approved", "rejected", "pending"].includes(status)) return res.status(400).json({ error: "Invalid status" });
  const [row] = await db
    .update(categorySuggestionsTable)
    .set({ status })
    .where(eq(categorySuggestionsTable.id, id))
    .returning();
  res.json(row);
});

export default router;
