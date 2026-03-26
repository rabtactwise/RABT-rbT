import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Search, Star, MapPin, ChevronRight, ShieldCheck, ArrowRight, LogIn, Lightbulb, Send, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { useAppStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import { Input, Button, Card, Badge, Dialog } from "@/components/ui/shared";
import { useGetProviders, useGetCategories, customFetch } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";
import { useMutation } from "@tanstack/react-query";

export default function Home() {
  const { lang, user } = useAppStore();
  const [, setLocation] = useLocation();
  const t = useTranslation(lang);
  const [loginPrompt, setLoginPrompt] = useState<{ titleAr: string; titleEn: string; dest: string } | null>(null);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [suggestNameAr, setSuggestNameAr] = useState("");
  const [suggestNameEn, setSuggestNameEn] = useState("");
  const [suggestDone, setSuggestDone] = useState(false);

  const handleStepClick = (dest: string, requireAuth = false) => {
    if (requireAuth && !user) {
      setLoginPrompt({
        dest,
        titleAr: dest === "/requests" ? "نشر طلب خدمة" : "حجز مزود",
        titleEn: dest === "/requests" ? "Post a Service Request" : "Book a Provider",
      });
      return;
    }
    setLocation(dest);
  };

  const suggestMutation = useMutation({
    mutationFn: () =>
      customFetch("/api/services/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nameAr: suggestNameAr.trim(), nameEn: suggestNameEn.trim() || undefined }),
      }),
    onSuccess: () => {
      setSuggestDone(true);
      setSuggestNameAr("");
      setSuggestNameEn("");
    },
  });

  const handleSuggestOpen = () => {
    if (!user) {
      setLoginPrompt({ dest: "", titleAr: "اقتراح خدمة جديدة", titleEn: "Suggest a New Service" });
      return;
    }
    setSuggestOpen(true);
    setSuggestDone(false);
  };

  const { data: categories = [] } = useGetCategories();
  const { data: providers = [] } = useGetProviders();

  const featuredProviders = providers.slice(0, 8);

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

        {/* Suggest a Service */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <button
            onClick={handleSuggestOpen}
            className="w-full flex items-center justify-center gap-2.5 py-3.5 border-2 border-dashed border-primary/30 rounded-2xl text-sm font-semibold text-primary hover:border-primary hover:bg-primary/5 transition-all group"
          >
            <Lightbulb className="w-4 h-4 group-hover:scale-110 transition-transform" />
            {lang === "ar" ? "لا تجد خدمتك؟ اقترح تصنيفاً جديداً" : "Don't see your service? Suggest a new category"}
          </button>
        </motion.div>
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
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-3">
            {featuredProviders.map((provider, i) => (
              <motion.div key={provider.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                <Link href={`/providers/${provider.id}`}>
                  <Card className="overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer group h-full flex flex-col border-border/60 hover:border-primary/30">
                    <div className="h-28 relative overflow-hidden bg-muted">
                      <img
                        src={provider.user?.avatarUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`}
                        alt={provider.user?.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-2 end-2 bg-white/90 backdrop-blur-sm px-1.5 py-0.5 rounded-lg text-xs font-bold flex items-center gap-1 shadow-sm">
                        <Star className="w-3 h-3 fill-orange-400 text-orange-400" />
                        {provider.rating?.toFixed(1) || (lang === "ar" ? "جديد" : "New")}
                      </div>
                    </div>
                    <div className="p-3 flex-1 flex flex-col">
                      <h3 className="font-bold text-sm truncate mb-0.5">{provider.user?.name}</h3>
                      <p className="text-primary font-medium text-xs truncate mb-2">{provider.category}</p>
                      <div className="flex items-center gap-1 text-muted-foreground text-xs mb-auto">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{provider.city}</span>
                      </div>
                      <div className="mt-2 pt-2 border-t border-border/50 flex items-center justify-between gap-1">
                        <span className="font-bold text-sm text-primary">{formatCurrency(provider.pricePerHour || 0, lang)}</span>
                        <span className="text-xs text-muted-foreground hidden sm:block">{t("price_per_hour")}</span>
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
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold">{t("how_it_works")}</h2>
          <p className="text-muted-foreground">
            {lang === "ar" ? "ثلاث خطوات بسيطة للحصول على الخدمة التي تحتاجها" : "Three simple steps to get the service you need"}
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: "01",
              icon: "🔍",
              titleEn: "Browse & Search",
              titleAr: "تصفح وابحث",
              descEn: "Explore service categories and find verified providers near you.",
              descAr: "استعرض تصنيفات الخدمات وابحث عن مزودين موثوقين بالقرب منك.",
              actionEn: "Browse Providers →",
              actionAr: "← تصفح المزودين",
              dest: "/providers",
              requireAuth: false,
            },
            {
              step: "02",
              icon: "📋",
              titleEn: "Post a Request",
              titleAr: "انشر طلبك",
              descEn: "Describe what you need, set your budget, and receive offers from providers.",
              descAr: "صف ما تحتاجه وحدد ميزانيتك واستقبل عروضاً من المزودين.",
              actionEn: "Post a Request →",
              actionAr: "← انشر طلب",
              dest: "/requests",
              requireAuth: true,
            },
            {
              step: "03",
              icon: "✅",
              titleEn: "Book & Get it Done",
              titleAr: "احجز وأنجز",
              descEn: "Choose the best provider, confirm your booking, and rate the service.",
              descAr: "اختر أفضل مزود وأكد حجزك وقيّم الخدمة بعد الإنتهاء.",
              actionEn: "Find a Provider →",
              actionAr: "← ابحث عن مزود",
              dest: "/providers",
              requireAuth: true,
            },
          ].map((step, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15 }}>
              <button
                type="button"
                onClick={() => handleStepClick(step.dest, step.requireAuth)}
                className="w-full text-start group"
              >
                <Card className="p-6 h-full border-border/60 hover:border-primary/50 hover:shadow-xl transition-all cursor-pointer group-hover:-translate-y-1 text-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                  <div className="text-5xl mb-4">{step.icon}</div>
                  <div className="text-xs font-bold text-primary bg-primary/10 w-fit mx-auto px-3 py-1 rounded-full mb-3">
                    {lang === "ar" ? `الخطوة ${step.step}` : `Step ${step.step}`}
                  </div>
                  <h3 className="font-bold text-lg mb-2">{lang === "ar" ? step.titleAr : step.titleEn}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                    {lang === "ar" ? step.descAr : step.descEn}
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-primary group-hover:gap-2.5 transition-all">
                    {lang === "ar" ? (
                      <><ArrowRight className="w-4 h-4 rtl:rotate-180" />{step.actionAr}</>
                    ) : (
                      <>{step.actionEn}<ArrowRight className="w-4 h-4" /></>
                    )}
                  </span>
                  {step.requireAuth && !user && (
                    <div className="absolute top-3 end-3 bg-orange-100 text-orange-600 text-xs px-2 py-1 rounded-full flex items-center gap-1 font-medium">
                      <LogIn className="w-3 h-3" />
                      {lang === "ar" ? "يتطلب تسجيل" : "Login required"}
                    </div>
                  )}
                </Card>
              </button>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            onClick={() => handleStepClick("/requests", true)}
            className="px-8 py-3 bg-gradient-to-r from-primary to-orange-500 text-white rounded-2xl font-bold text-lg shadow-lg shadow-primary/30 hover:-translate-y-0.5 transition-all"
          >
            {lang === "ar" ? "انشر طلبك الآن" : "Post a Request Now"}
          </button>
          <Link href="/providers">
            <button className="px-8 py-3 border-2 border-border rounded-2xl font-bold text-lg hover:border-primary hover:text-primary transition-all">
              {lang === "ar" ? "تصفح المزودين" : "Browse Providers"}
            </button>
          </Link>
        </div>
      </section>

      {/* Suggest a Service Dialog */}
      <Dialog
        isOpen={suggestOpen}
        onClose={() => { setSuggestOpen(false); setSuggestDone(false); }}
        title={lang === "ar" ? "اقترح تصنيف خدمة جديد" : "Suggest a New Service Category"}
      >
        {suggestDone ? (
          <div className="py-8 flex flex-col items-center gap-4 text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h3 className="font-bold text-lg mb-1">
                {lang === "ar" ? "شكراً! تم إرسال اقتراحك" : "Thank you! Your suggestion was sent"}
              </h3>
              <p className="text-muted-foreground text-sm">
                {lang === "ar"
                  ? "سيراجع فريقنا اقتراحك وسيُضاف عند الموافقة عليه."
                  : "Our team will review your suggestion and add it once approved."}
              </p>
            </div>
            <Button onClick={() => { setSuggestOpen(false); setSuggestDone(false); }} className="mt-2">
              {lang === "ar" ? "إغلاق" : "Close"}
            </Button>
          </div>
        ) : (
          <div className="py-4 space-y-5">
            <div className="flex items-start gap-3 bg-primary/5 border border-primary/20 rounded-xl p-4">
              <Lightbulb className="w-5 h-5 text-primary mt-0.5 shrink-0" />
              <p className="text-sm text-muted-foreground">
                {lang === "ar"
                  ? "هل تبحث عن خدمة غير متوفرة في قائمتنا؟ اقترحها وسيراجعها فريقنا للموافقة عليها ونشرها."
                  : "Can't find a service in our list? Suggest it and our team will review it for approval."}
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold mb-1.5">
                  {lang === "ar" ? "اسم الخدمة بالعربية *" : "Service Name in Arabic *"}
                </label>
                <input
                  value={suggestNameAr}
                  onChange={(e) => setSuggestNameAr(e.target.value)}
                  placeholder={lang === "ar" ? "مثال: تركيب الطاقة الشمسية" : "Example: تركيب الطاقة الشمسية"}
                  dir="rtl"
                  className="w-full border-2 border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary bg-background"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5">
                  {lang === "ar" ? "اسم الخدمة بالإنجليزية (اختياري)" : "Service Name in English (optional)"}
                </label>
                <input
                  value={suggestNameEn}
                  onChange={(e) => setSuggestNameEn(e.target.value)}
                  placeholder="e.g. Solar Panel Installation"
                  dir="ltr"
                  className="w-full border-2 border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary bg-background"
                />
              </div>
            </div>

            {suggestMutation.isError && (
              <p className="text-sm text-destructive bg-destructive/10 px-4 py-2 rounded-xl">
                {lang === "ar" ? "حدث خطأ، يرجى المحاولة مجدداً." : "An error occurred, please try again."}
              </p>
            )}

            <div className="flex gap-3 pt-1">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setSuggestOpen(false)}
              >
                {lang === "ar" ? "إلغاء" : "Cancel"}
              </Button>
              <Button
                className="flex-1"
                disabled={!suggestNameAr.trim() || suggestMutation.isPending}
                onClick={() => suggestMutation.mutate()}
              >
                <Send className="w-4 h-4 me-2" />
                {suggestMutation.isPending
                  ? (lang === "ar" ? "جاري الإرسال..." : "Sending...")
                  : (lang === "ar" ? "إرسال الاقتراح" : "Send Suggestion")}
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      {/* Login Prompt Dialog */}
      <Dialog
        isOpen={!!loginPrompt}
        onClose={() => setLoginPrompt(null)}
        title={lang === "ar" ? "يتطلب تسجيل الدخول" : "Login Required"}
      >
        <div className="py-4 space-y-5">
          <div className="flex flex-col items-center gap-4 text-center py-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <LogIn className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h3 className="font-bold text-lg mb-1">
                {lang === "ar"
                  ? `لإتمام "${loginPrompt?.titleAr}" يجب تسجيل الدخول أولاً`
                  : `To "${loginPrompt?.titleEn}" you need to be logged in`}
              </h3>
              <p className="text-muted-foreground text-sm">
                {lang === "ar"
                  ? "سجّل دخولك أو أنشئ حساباً جديداً مجاناً"
                  : "Sign in or create a free account to continue"}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => { setLoginPrompt(null); setLocation("/register"); }}
              className="py-3 border-2 border-border rounded-xl font-bold hover:border-primary hover:text-primary transition-all"
            >
              {lang === "ar" ? "حساب جديد" : "Register"}
            </button>
            <button
              onClick={() => { setLoginPrompt(null); setLocation("/login"); }}
              className="py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all"
            >
              {lang === "ar" ? "تسجيل الدخول" : "Login"}
            </button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
