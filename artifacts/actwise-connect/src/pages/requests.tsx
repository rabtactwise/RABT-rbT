import { useState } from "react";
import { Link } from "wouter";
import { format } from "date-fns";
import { ar, enUS } from "date-fns/locale";
import { MapPin, Filter, Plus } from "lucide-react";
import { useAppStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import { Button, Card, Badge, Dialog, Input } from "@/components/ui/shared";
import { useGetServiceRequests, useCreateServiceRequest, useGetCategories } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";

export default function Requests() {
  const { lang, user } = useAppStore();
  const t = useTranslation(lang);
  const { data: requests = [], refetch } = useGetServiceRequests();
  const { data: categories = [] } = useGetCategories();
  const createReq = useCreateServiceRequest();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ title: "", description: "", category: "", city: "", budget: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createReq.mutate({
      data: {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        city: formData.city,
        budget: Number(formData.budget),
      }
    }, {
      onSuccess: () => {
        setIsModalOpen(false);
        refetch();
      }
    });
  };

  const isClient = user?.role === "client";

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card p-6 rounded-3xl border border-border shadow-sm">
        <div>
          <h1 className="text-3xl font-bold mb-2">{t("requests")}</h1>
          <p className="text-muted-foreground">
            {lang === "ar" ? "تصفح طلبات العملاء المفتوحة للتقديم" : "Browse open client requests to apply"}
          </p>
        </div>
        {isClient && (
          <Button onClick={() => setIsModalOpen(true)} className="shrink-0 shadow-primary/30">
            <Plus className="w-5 h-5 me-2" />
            {t("post_request")}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Filters sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-6 sticky top-24">
            <h3 className="font-bold flex items-center gap-2 mb-6 text-lg border-b border-border pb-4">
              <Filter className="w-5 h-5 text-primary" /> {lang === "ar" ? "تصفية" : "Filter"}
            </h3>
            {/* Simple static filter UI for visual completeness */}
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold mb-2 block">{t("categories")}</label>
                <select className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="">{lang === "ar" ? "الكل" : "All"}</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{lang === "ar" ? c.nameAr : c.nameEn}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-semibold mb-2 block">{t("city")}</label>
                <Input placeholder={t("city")} />
              </div>
            </div>
          </Card>
        </div>

        {/* Requests List */}
        <div className="lg:col-span-2 space-y-4">
          {requests.length === 0 ? (
            <Card className="p-12 text-center text-muted-foreground border-dashed border-2">
              <ClipboardList className="w-16 h-16 mx-auto mb-4 opacity-20" />
              {t("no_results")}
            </Card>
          ) : (
            requests.map(req => (
              <Card key={req.id} className="p-6 hover:shadow-md transition-shadow">
                <div className="flex flex-col sm:flex-row justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="default" className="bg-primary/10 text-primary">{req.category}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(req.createdAt), "PPP", { locale: lang === "ar" ? ar : enUS })}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-foreground">{req.title}</h3>
                  </div>
                  <div className="text-start sm:text-end shrink-0">
                    <p className="text-sm text-muted-foreground uppercase">{t("budget")}</p>
                    <p className="text-2xl font-bold text-primary">{formatCurrency(req.budget || 0, lang)}</p>
                  </div>
                </div>
                <p className="text-muted-foreground mb-6 line-clamp-2">{req.description}</p>
                <div className="flex items-center justify-between border-t border-border pt-4">
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1.5 text-muted-foreground bg-muted px-3 py-1 rounded-lg">
                      <MapPin className="w-4 h-4" /> {req.city}
                    </div>
                  </div>
                  {user?.role === "provider" && req.status === "open" && (
                    <Button size="sm">{t("apply")}</Button>
                  )}
                </div>
              </Card>
            ))
          )}
        </div>
      </div>

      <Dialog isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={t("post_request")}>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Title</label>
            <Input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">{t("categories")}</label>
            <select required className="w-full bg-background border border-border rounded-xl px-4 py-3" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
              <option value="">Select...</option>
              {categories.map(c => <option key={c.id} value={c.id}>{lang === "ar" ? c.nameAr : c.nameEn}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">{t("description")}</label>
            <textarea required className="w-full bg-background border border-border rounded-xl px-4 py-3 min-h-[100px]" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">{t("city")}</label>
              <Input required value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">{t("budget")}</label>
              <Input required type="number" value={formData.budget} onChange={e => setFormData({...formData, budget: e.target.value})} />
            </div>
          </div>
          <Button type="submit" className="w-full mt-6" disabled={createReq.isPending}>
            {createReq.isPending ? "..." : t("post_request")}
          </Button>
        </form>
      </Dialog>
    </div>
  );
}
