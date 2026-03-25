import { Link } from "wouter";
import { Search, Star, MapPin, ChevronRight, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { useAppStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import { Input, Button, Card, Badge } from "@/components/ui/shared";
import { useGetProviders, useGetCategories } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";

export default function Home() {
  const { lang } = useAppStore();
  const t = useTranslation(lang);

  const { data: categories = [] } = useGetCategories();
  const { data: providers = [] } = useGetProviders();

  const featuredProviders = providers.slice(0, 4);

  return (
    <div className="space-y-16 pb-8">
      {/* Hero Section */}
      <section className="relative rounded-[2.5rem] overflow-hidden bg-secondary text-white shadow-2xl">
        <div className="absolute inset-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="ACTWISE Connect Background" 
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-secondary via-secondary/80 to-transparent" />
        </div>
        
        <div className="relative px-6 py-20 md:py-32 flex flex-col items-center text-center max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Badge variant="warning" className="mb-6 bg-primary/20 text-orange-300 border border-primary/30 backdrop-blur-md">
              <ShieldCheck className="w-4 h-4 inline me-2" />
              Verified Professionals
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              {lang === "ar" ? "ابحث عن أفضل مزودي الخدمات في مدينتك" : "Find the best service providers in your city"}
            </h1>
            <p className="text-lg md:text-xl text-white/70 mb-10">
              {lang === "ar" ? "سوق متكامل يربطك بأمهر الحرفيين والمهنيين الموثوقين لجميع احتياجاتك." : "A complete marketplace connecting you with skilled, trusted professionals for all your needs."}
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="w-full max-w-xl relative">
            <div className="p-2 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 flex items-center gap-2 shadow-2xl">
              <div className="flex-1 text-foreground">
                <Input 
                  placeholder={t("search_placeholder")} 
                  icon={<Search className="w-5 h-5" />} 
                  className="bg-white/90 border-0 focus:ring-0 rounded-xl"
                />
              </div>
              <Button className="shrink-0 rounded-xl h-[52px]">
                {lang === "ar" ? "بحث" : "Search"}
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">{t("top_categories")}</h2>
          <Link href="/categories" className="text-primary font-medium flex items-center hover:underline">
            {t("see_all")} <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.slice(0, 4).map((cat, i) => (
            <motion.div key={cat.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Link href={`/providers?category=${cat.id}`}>
                <Card className="p-6 flex flex-col items-center justify-center text-center gap-4 hover:border-primary hover:shadow-lg transition-all group cursor-pointer h-full bg-gradient-to-b from-card to-background">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                    {cat.icon}
                  </div>
                  <h3 className="font-bold">{lang === "ar" ? cat.nameAr : cat.nameEn}</h3>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Providers */}
      {featuredProviders.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">{t("featured_providers")}</h2>
            <Link href="/providers" className="text-primary font-medium flex items-center hover:underline">
              {t("see_all")} <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProviders.map((provider, i) => (
              <motion.div key={provider.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                <Link href={`/providers/${provider.id}`}>
                  <Card className="overflow-hidden hover:shadow-xl transition-all cursor-pointer group h-full flex flex-col">
                    <div className="h-48 relative overflow-hidden bg-muted">
                      <img 
                        src={provider.user?.avatarUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`}
                        alt={provider.user?.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 end-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-sm font-bold flex items-center gap-1 shadow-sm">
                        <Star className="w-4 h-4 fill-orange-400 text-orange-400" />
                        {provider.rating?.toFixed(1) || (lang === "ar" ? "جديد" : "New")}
                      </div>
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="font-bold text-lg mb-1">{provider.user?.name}</h3>
                      <p className="text-primary font-medium text-sm mb-3">{provider.category}</p>
                      <div className="flex items-center gap-2 text-muted-foreground text-sm mb-auto">
                        <MapPin className="w-4 h-4" />
                        {provider.city}
                      </div>
                      <div className="mt-4 pt-4 border-t border-border/50 flex items-center justify-between">
                        <span className="font-bold text-lg">{formatCurrency(provider.pricePerHour || 0, lang)}</span>
                        <span className="text-xs text-muted-foreground uppercase">{t("price_per_hour")}</span>
                      </div>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* How It Works */}
      <section className="space-y-8">
        <h2 className="text-2xl font-bold text-center">{t("how_it_works")}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: "01",
              icon: "🔍",
              titleEn: "Browse & Search",
              titleAr: "تصفح وابحث",
              descEn: "Explore service categories and find verified providers near you.",
              descAr: "استعرض تصنيفات الخدمات وابحث عن مزودين موثوقين بالقرب منك.",
            },
            {
              step: "02",
              icon: "📋",
              titleEn: "Post a Request",
              titleAr: "انشر طلبك",
              descEn: "Describe what you need, set your budget, and receive offers from providers.",
              descAr: "صف ما تحتاجه وحدد ميزانيتك واستقبل عروضاً من المزودين.",
            },
            {
              step: "03",
              icon: "✅",
              titleEn: "Book & Get it Done",
              titleAr: "احجز وأنجز",
              descEn: "Choose the best provider, confirm your booking, and rate the service.",
              descAr: "اختر أفضل مزود وأكد حجزك وقيّم الخدمة بعد الإنتهاء.",
            },
          ].map((step, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15 }}>
              <Card className="p-6 h-full border-border/60 hover:border-primary/30 hover:shadow-lg transition-all text-center">
                <div className="text-5xl mb-4">{step.icon}</div>
                <div className="text-xs font-bold text-primary bg-primary/10 w-fit mx-auto px-3 py-1 rounded-full mb-3">
                  {lang === "ar" ? `الخطوة ${step.step}` : `Step ${step.step}`}
                </div>
                <h3 className="font-bold text-lg mb-2">{lang === "ar" ? step.titleAr : step.titleEn}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{lang === "ar" ? step.descAr : step.descEn}</p>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link href="/requests">
            <button className="px-8 py-3 bg-gradient-to-r from-primary to-orange-500 text-white rounded-2xl font-bold text-lg shadow-lg shadow-primary/30 hover:-translate-y-0.5 transition-all">
              {lang === "ar" ? "انشر طلبك الآن" : "Post a Request Now"}
            </button>
          </Link>
          <Link href="/providers">
            <button className="px-8 py-3 border-2 border-border rounded-2xl font-bold text-lg hover:border-primary hover:text-primary transition-all">
              {lang === "ar" ? "تصفح المزودين" : "Browse Providers"}
            </button>
          </Link>
        </div>
      </section>
    </div>
  );
}
