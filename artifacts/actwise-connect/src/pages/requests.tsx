import { useState } from "react";
import { Link } from "wouter";
import { format } from "date-fns";
import { ar, enUS } from "date-fns/locale";
import { MapPin, Filter, Plus, ClipboardList, Clock, DollarSign, ChevronRight, LogIn, Loader2, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import { Button, Card, Badge, Dialog, Input } from "@/components/ui/shared";
import { useGetServiceRequests, useCreateServiceRequest, useGetCategories } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";

const STATUS_COLORS: Record<string, "default" | "success" | "warning" | "error"> = {
  open: "success",
  in_progress: "warning",
  completed: "default",
  cancelled: "error",
};

export default function Requests() {
  const { lang, user } = useAppStore();
  const t = useTranslation(lang);
  const [filterCategory, setFilterCategory] = useState("");
  const [filterCity, setFilterCity] = useState("");

  const { data: requests = [], refetch, isLoading } = useGetServiceRequests({
    category: filterCategory || undefined,
    city: filterCity || undefined,
  });
  const { data: categories = [] } = useGetCategories();
  const createReq = useCreateServiceRequest();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    city: "",
    budget: "",
  });

  const isClient = user?.role === "client";
  const isProvider = user?.role === "provider";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createReq.mutate(
      {
        data: {
          title: formData.title,
          description: formData.description,
          category: formData.category,
          city: formData.city,
          budget: Number(formData.budget) || undefined,
        },
      },
      {
        onSuccess: () => {
          setSuccess(true);
          setTimeout(() => {
            setIsModalOpen(false);
            setSuccess(false);
            setFormData({ title: "", description: "", category: "", city: "", budget: "" });
            refetch();
          }, 1500);
        },
      }
    );
  };

  const categoryName = (id: string) => {
    const cat = categories.find((c) => c.id === id);
    if (!cat) return id;
    return lang === "ar" ? cat.nameAr : cat.nameEn;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card p-6 rounded-3xl border border-border shadow-sm"
      >
        <div>
          <h1 className="text-3xl font-bold mb-1">{t("requests")}</h1>
          <p className="text-muted-foreground text-sm">
            {isProvider
              ? lang === "ar"
                ? "تصفح طلبات العملاء المفتوحة وتقدم إليها"
                : "Browse open client requests and apply"
              : lang === "ar"
              ? "أنشر طلبك واحصل على عروض من المزودين"
              : "Post your request and receive offers from providers"}
          </p>
        </div>
        {isClient && (
          <Button onClick={() => setIsModalOpen(true)} className="shrink-0 gap-2">
            <Plus className="w-5 h-5" />
            {t("post_request")}
          </Button>
        )}
        {!user && (
          <Link href="/login">
            <Button variant="outline" className="shrink-0 gap-2">
              <LogIn className="w-5 h-5" />
              {lang === "ar" ? "سجل دخولك لنشر طلب" : "Login to post a request"}
            </Button>
          </Link>
        )}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters sidebar */}
        <div className="lg:col-span-1">
          <Card className="p-5 sticky top-20">
            <h3 className="font-bold flex items-center gap-2 mb-5 border-b border-border pb-3">
              <Filter className="w-4 h-4 text-primary" />
              {lang === "ar" ? "تصفية النتائج" : "Filter Results"}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold mb-2 block text-muted-foreground uppercase tracking-wide">
                  {t("categories")}
                </label>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="w-full bg-background border-2 border-border rounded-xl px-3 py-2.5 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all text-sm"
                >
                  <option value="">{lang === "ar" ? "جميع التصنيفات" : "All Categories"}</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {lang === "ar" ? c.nameAr : c.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-semibold mb-2 block text-muted-foreground uppercase tracking-wide">
                  {t("city")}
                </label>
                <Input
                  placeholder={lang === "ar" ? "أي مدينة..." : "Any city..."}
                  value={filterCity}
                  onChange={(e) => setFilterCity(e.target.value)}
                  className="text-sm"
                />
              </div>
              {(filterCategory || filterCity) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { setFilterCategory(""); setFilterCity(""); }}
                  className="w-full text-muted-foreground"
                >
                  {lang === "ar" ? "مسح الفلاتر" : "Clear Filters"}
                </Button>
              )}
            </div>

            {/* Stats */}
            <div className="mt-6 pt-5 border-t border-border space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{lang === "ar" ? "إجمالي الطلبات" : "Total Requests"}</span>
                <span className="font-bold text-primary">{requests.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{lang === "ar" ? "مفتوحة" : "Open"}</span>
                <span className="font-bold text-green-600">{requests.filter((r) => r.status === "open").length}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Requests List */}
        <div className="lg:col-span-3 space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-20 text-muted-foreground gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              {lang === "ar" ? "جاري التحميل..." : "Loading..."}
            </div>
          ) : requests.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Card className="p-16 text-center border-dashed border-2">
                <ClipboardList className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
                <p className="text-muted-foreground font-medium">{t("no_results")}</p>
                {isClient && (
                  <Button onClick={() => setIsModalOpen(true)} className="mt-6 gap-2">
                    <Plus className="w-4 h-4" />
                    {t("post_request")}
                  </Button>
                )}
              </Card>
            </motion.div>
          ) : (
            <AnimatePresence>
              {requests.map((req, i) => (
                <motion.div
                  key={req.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card className="p-5 hover:shadow-md hover:border-primary/20 transition-all">
                    {/* Top Row */}
                    <div className="flex flex-col sm:flex-row justify-between gap-3 mb-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={STATUS_COLORS[req.status] || "default"}>
                            {t(`status_${req.status}` as any)}
                          </Badge>
                          <span className="text-xs bg-primary/10 text-primary font-semibold px-2.5 py-1 rounded-full">
                            {categoryName(req.category)}
                          </span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {format(new Date(req.createdAt), "d MMM yyyy", {
                              locale: lang === "ar" ? ar : enUS,
                            })}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold leading-tight">{req.title}</h3>
                      </div>

                      {req.budget != null && req.budget > 0 && (
                        <div className="sm:text-end shrink-0 bg-primary/5 rounded-2xl px-4 py-3 border border-primary/10">
                          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">
                            {t("budget")}
                          </p>
                          <p className="text-xl font-bold text-primary leading-none">
                            {formatCurrency(req.budget, lang)}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Description */}
                    <p className="text-muted-foreground text-sm mb-4 line-clamp-2 leading-relaxed">
                      {req.description}
                    </p>

                    {/* Bottom Row */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/60">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                          <MapPin className="w-4 h-4 text-primary/60" />
                          {req.city}
                        </span>
                        {req.client && (
                          <span className="text-xs text-muted-foreground">
                            {lang === "ar" ? "بواسطة:" : "By:"}{" "}
                            <strong className="text-foreground">{req.client.name}</strong>
                          </span>
                        )}
                        {req.applications && req.applications.length > 0 && (
                          <span className="text-xs bg-muted px-2 py-1 rounded-lg text-muted-foreground">
                            {req.applications.length} {lang === "ar" ? "عروض" : "offers"}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {isProvider && req.status === "open" && (
                          <Button size="sm" className="gap-1.5">
                            {t("apply")}
                            <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                          </Button>
                        )}
                        {isClient && req.clientId === user?.id && (
                          <span className="text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-medium">
                            {lang === "ar" ? "طلبك" : "Your Request"}
                          </span>
                        )}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>

      {/* Post Request Dialog */}
      <Dialog
        isOpen={isModalOpen}
        onClose={() => !createReq.isPending && setIsModalOpen(false)}
        title={lang === "ar" ? "نشر طلب خدمة جديد" : "Post a New Service Request"}
      >
        {success ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-10 flex flex-col items-center gap-4 text-center"
          >
            <CheckCircle2 className="w-16 h-16 text-green-500" />
            <h3 className="text-xl font-bold">
              {lang === "ar" ? "تم نشر طلبك بنجاح!" : "Request posted successfully!"}
            </h3>
            <p className="text-muted-foreground text-sm">
              {lang === "ar"
                ? "سيتواصل معك المزودون قريباً"
                : "Providers will reach out to you soon"}
            </p>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            {/* Category */}
            <div>
              <label className="block text-sm font-semibold mb-1.5">
                {t("categories")} <span className="text-destructive">*</span>
              </label>
              <select
                required
                className="w-full bg-background border-2 border-border rounded-xl px-4 py-3 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <option value="">{lang === "ar" ? "اختر التصنيف..." : "Select category..."}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icon} {lang === "ar" ? c.nameAr : c.nameEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-semibold mb-1.5">
                {lang === "ar" ? "عنوان الطلب" : "Request Title"} <span className="text-destructive">*</span>
              </label>
              <Input
                required
                placeholder={lang === "ar" ? "مثال: تركيب مكيف هواء..." : "e.g. Install air conditioner..."}
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold mb-1.5">
                {t("description")} <span className="text-destructive">*</span>
              </label>
              <textarea
                required
                placeholder={
                  lang === "ar"
                    ? "اشرح طلبك بالتفصيل: ما تحتاجه، المساحة، الوقت المناسب..."
                    : "Describe your request in detail: what you need, area size, preferred time..."
                }
                className="w-full bg-background border-2 border-border text-foreground rounded-xl px-4 py-3 min-h-[100px] focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none text-sm"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            {/* City + Budget */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold mb-1.5">
                  {t("city")} <span className="text-destructive">*</span>
                </label>
                <Input
                  required
                  placeholder={lang === "ar" ? "الخرطوم..." : "Khartoum..."}
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5">
                  {t("budget")}{" "}
                  <span className="text-muted-foreground font-normal text-xs">(SDG)</span>
                </label>
                <Input
                  type="number"
                  placeholder="5000"
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                  icon={<DollarSign className="w-4 h-4" />}
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setIsModalOpen(false)}
                disabled={createReq.isPending}
              >
                {lang === "ar" ? "إلغاء" : "Cancel"}
              </Button>
              <Button type="submit" className="flex-1 gap-2" disabled={createReq.isPending}>
                {createReq.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {lang === "ar" ? "جاري النشر..." : "Posting..."}
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    {t("post_request")}
                  </>
                )}
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  );
}
