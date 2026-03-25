import { Router } from "express";

const router = Router();

const categories = [
  { id: "construction", nameEn: "Construction & Contracting", nameAr: "البناء والمقاولات", icon: "🏗️", description: "Building and construction services", descriptionAr: "خدمات البناء والإنشاء" },
  { id: "technical", nameEn: "Technical Services", nameAr: "الخدمات التقنية", icon: "⚡", description: "Electrical, plumbing, and technical work", descriptionAr: "أعمال كهربائية وسباكة وتقنية" },
  { id: "cleaning", nameEn: "Cleaning Services", nameAr: "خدمات النظافة", icon: "🧹", description: "Home and office cleaning", descriptionAr: "تنظيف المنازل والمكاتب" },
  { id: "landscaping", nameEn: "Landscaping & Outdoor", nameAr: "تنسيق الحدائق", icon: "🌿", description: "Garden design and outdoor services", descriptionAr: "تصميم الحدائق والخدمات الخارجية" },
  { id: "maintenance", nameEn: "Maintenance", nameAr: "الصيانة", icon: "🔧", description: "General maintenance and repair", descriptionAr: "الصيانة العامة والإصلاح" },
];

router.get("/categories", (_req, res) => {
  res.json(categories);
});

export default router;
