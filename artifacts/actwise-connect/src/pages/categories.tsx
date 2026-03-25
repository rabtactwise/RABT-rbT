import { Link } from "wouter";
import { motion } from "framer-motion";
import { useAppStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import { Card } from "@/components/ui/shared";
import { useGetCategories } from "@workspace/api-client-react";

export default function Categories() {
  const { lang } = useAppStore();
  const t = useTranslation(lang);
  const { data: categories = [], isLoading } = useGetCategories();

  if (isLoading) {
    return <div className="p-8 text-center animate-pulse">{t("home")}...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">{t("categories")}</h1>
        <p className="text-muted-foreground">
          {lang === "ar" ? "تصفح جميع الخدمات المتاحة" : "Browse all available services"}
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {categories.map((cat, i) => (
          <motion.div key={cat.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
            <Link href={`/providers?category=${cat.id}`}>
              <Card className="p-6 flex flex-col items-center text-center gap-4 hover:border-primary hover:shadow-lg transition-all group cursor-pointer bg-gradient-to-br from-card to-background h-full">
                <div className="w-20 h-20 rounded-full bg-primary/10 text-primary flex items-center justify-center text-4xl group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-300 shadow-inner">
                  {cat.icon}
                </div>
                <div>
                  <h3 className="font-bold text-lg">{lang === "ar" ? cat.nameAr : cat.nameEn}</h3>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                    {lang === "ar" ? cat.descriptionAr : cat.description}
                  </p>
                </div>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
