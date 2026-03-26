import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck, ShieldX, Clock, CheckCircle2, Users,
  ChevronDown, Loader2, ShieldAlert, Lightbulb, CheckCheck, X
} from "lucide-react";
import { useAppStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import { Card, Button } from "@/components/ui/shared";
import {
  useAdminGetPendingProviders,
  useAdminApproveProvider,
  customFetch,
} from "@workspace/api-client-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

type ApprovalStatus = "pending" | "approved" | "rejected" | "verified";
type SuggestionStatus = "pending" | "approved" | "rejected";

const STATUS_META: Record<ApprovalStatus, { labelAr: string; labelEn: string; color: string; icon: React.ReactNode }> = {
  pending:  { labelAr: "في الانتظار",    labelEn: "Pending",   color: "bg-orange-100 text-orange-700 border-orange-200",  icon: <Clock className="w-3.5 h-3.5" /> },
  approved: { labelAr: "تمت الموافقة",  labelEn: "Approved",  color: "bg-green-100 text-green-700 border-green-200",     icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
  verified: { labelAr: "مجاز",          labelEn: "Verified",  color: "bg-blue-100 text-blue-700 border-blue-200",         icon: <ShieldCheck className="w-3.5 h-3.5" /> },
  rejected: { labelAr: "مرفوض",         labelEn: "Rejected",  color: "bg-red-100 text-red-700 border-red-200",            icon: <ShieldX className="w-3.5 h-3.5" /> },
};

function StatusBadge({ status, lang }: { status: ApprovalStatus; lang: "ar" | "en" }) {
  const meta = STATUS_META[status] || STATUS_META.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${meta.color}`}>
      {meta.icon}
      {lang === "ar" ? meta.labelAr : meta.labelEn}
    </span>
  );
}

function SuggestionStatusBadge({ status, lang }: { status: SuggestionStatus; lang: "ar" | "en" }) {
  const cfg = {
    pending:  { ar: "في الانتظار", en: "Pending",  cls: "bg-orange-100 text-orange-700 border-orange-200" },
    approved: { ar: "مقبول",       en: "Approved", cls: "bg-green-100 text-green-700 border-green-200" },
    rejected: { ar: "مرفوض",       en: "Rejected", cls: "bg-red-100 text-red-700 border-red-200" },
  };
  const c = cfg[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${c.cls}`}>
      {lang === "ar" ? c.ar : c.en}
    </span>
  );
}

export default function AdminDashboard() {
  const { lang, user } = useAppStore();
  const t = useTranslation(lang);
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<"pending" | "all" | "suggestions">("pending");
  const [filterStatus, setFilterStatus] = useState<ApprovalStatus | "">("");

  const { data: pendingProviders = [], refetch: refetchPending, isLoading: loadingPending } = useAdminGetPendingProviders();

  const { data: allProviders = [], refetch: refetchAll, isLoading: loadingAll } = useQuery({
    queryKey: ["admin-all-providers", filterStatus],
    queryFn: () => {
      const url = filterStatus
        ? `/api/providers/admin/all?status=${filterStatus}`
        : `/api/providers/admin/all`;
      return customFetch<any[]>(url);
    },
    enabled: user?.role === "admin",
  });

  const { data: suggestions = [], isLoading: loadingSuggestions } = useQuery({
    queryKey: ["admin-suggestions"],
    queryFn: () => customFetch<any[]>("/api/services/suggestions"),
    enabled: user?.role === "admin",
  });

  const suggestionMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: SuggestionStatus }) =>
      customFetch(`/api/services/suggestions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-suggestions"] }),
  });

  const approveMutation = useAdminApproveProvider();

  if (user?.role !== "admin") {
    return (
      <div className="p-16 text-center text-destructive font-bold">
        <ShieldAlert className="w-16 h-16 mx-auto mb-4 opacity-40" />
        {lang === "ar" ? "وصول مرفوض - للمدراء فقط" : "Access Denied — Admins only"}
      </div>
    );
  }

  const handleStatus = (id: number, status: ApprovalStatus) => {
    approveMutation.mutate(
      { id, data: { status } },
      {
        onSuccess: () => {
          refetchPending();
          refetchAll();
        },
      }
    );
  };

  const counts = {
    pending:  allProviders.filter((p: any) => p.approvalStatus === "pending").length,
    approved: allProviders.filter((p: any) => p.approvalStatus === "approved").length,
    verified: allProviders.filter((p: any) => p.approvalStatus === "verified").length,
    rejected: allProviders.filter((p: any) => p.approvalStatus === "rejected").length,
  };

  const pendingSuggestions = suggestions.filter((s: any) => s.status === "pending");

  const displayedProviders = activeTab === "pending" ? pendingProviders : allProviders;
  const isLoading = activeTab === "pending" ? loadingPending : loadingAll;

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-10">
      {/* Header */}
      <div className="bg-secondary text-secondary-foreground p-8 rounded-3xl relative overflow-hidden">
        <div className="absolute -end-20 -top-20 w-64 h-64 bg-primary/10 blur-[100px] rounded-full" />
        <div className="relative">
          <h1 className="text-3xl font-bold mb-1">{t("admin")}</h1>
          <p className="text-secondary-foreground/70">
            {lang === "ar" ? "إدارة مزودي الخدمة والموافقة على الطلبات" : "Manage service providers and approve requests"}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {(["pending", "approved", "verified", "rejected"] as ApprovalStatus[]).map((s) => {
          const meta = STATUS_META[s];
          return (
            <button
              key={s}
              onClick={() => { setActiveTab("all"); setFilterStatus(s); }}
              className="text-start"
            >
              <Card className={`p-5 hover:shadow-md transition-all cursor-pointer border-2 ${filterStatus === s && activeTab === "all" ? "border-primary" : "border-transparent"}`}>
                <div className="flex items-start justify-between mb-3">
                  <span className={`p-2 rounded-xl border ${meta.color}`}>{meta.icon}</span>
                  <span className="text-3xl font-bold">{counts[s]}</span>
                </div>
                <p className="text-sm font-semibold text-muted-foreground">
                  {lang === "ar" ? meta.labelAr : meta.labelEn}
                </p>
              </Card>
            </button>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-1 flex-wrap">
        {[
          { key: "pending",     labelAr: "طلبات الانضمام",       labelEn: "Pending Requests",   badge: pendingProviders.length },
          { key: "all",         labelAr: "جميع المزودين",        labelEn: "All Providers",       badge: 0 },
          { key: "suggestions", labelAr: "اقتراحات التصنيفات",   labelEn: "Category Suggestions", badge: pendingSuggestions.length },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => { setActiveTab(tab.key as any); if (tab.key === "all") setFilterStatus(""); }}
            className={`px-5 py-2.5 font-semibold text-sm rounded-t-xl transition-all flex items-center gap-2 ${
              activeTab === tab.key
                ? "bg-primary text-white"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.key === "suggestions" && <Lightbulb className="w-4 h-4" />}
            {lang === "ar" ? tab.labelAr : tab.labelEn}
            {tab.badge > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === tab.key ? "bg-white/30" : "bg-primary/10 text-primary"}`}>
                {tab.badge}
              </span>
            )}
          </button>
        ))}

        {activeTab === "all" && (
          <div className="ms-auto">
            <div className="relative">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="appearance-none bg-background border-2 border-border rounded-xl ps-4 pe-8 py-2 text-sm font-medium focus:outline-none focus:border-primary"
              >
                <option value="">{lang === "ar" ? "جميع الحالات" : "All Statuses"}</option>
                {(["pending", "approved", "verified", "rejected"] as ApprovalStatus[]).map(s => (
                  <option key={s} value={s}>{lang === "ar" ? STATUS_META[s].labelAr : STATUS_META[s].labelEn}</option>
                ))}
              </select>
              <ChevronDown className="absolute end-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>
        )}
      </div>

      {/* Category Suggestions Tab */}
      {activeTab === "suggestions" && (
        loadingSuggestions ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground gap-2">
            <Loader2 className="w-5 h-5 animate-spin" />
            {lang === "ar" ? "جاري التحميل..." : "Loading..."}
          </div>
        ) : suggestions.length === 0 ? (
          <Card className="p-16 text-center border-dashed border-2">
            <Lightbulb className="w-16 h-16 mx-auto mb-4 text-muted-foreground/20" />
            <p className="text-muted-foreground font-medium">
              {lang === "ar" ? "لا توجد اقتراحات بعد" : "No suggestions yet"}
            </p>
          </Card>
        ) : (
          <AnimatePresence mode="popLayout">
            <div className="space-y-3">
              {suggestions.map((s: any, i: number) => (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Card className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                          <Lightbulb className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <h3 className="font-bold text-base">{s.nameAr}</h3>
                            {s.nameEn && <span className="text-sm text-muted-foreground">/ {s.nameEn}</span>}
                            <SuggestionStatusBadge status={s.status} lang={lang} />
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {lang === "ar" ? "مُقترح بتاريخ:" : "Suggested on:"}{" "}
                            {new Date(s.createdAt).toLocaleDateString(lang === "ar" ? "ar-SD" : "en-GB")}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-2 shrink-0">
                        {s.status !== "approved" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-green-500 text-green-600 hover:bg-green-50"
                            disabled={suggestionMutation.isPending}
                            onClick={() => suggestionMutation.mutate({ id: s.id, status: "approved" })}
                          >
                            <CheckCheck className="w-4 h-4 me-1.5" />
                            {lang === "ar" ? "موافقة" : "Approve"}
                          </Button>
                        )}
                        {s.status !== "rejected" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-red-500 text-red-600 hover:bg-red-50"
                            disabled={suggestionMutation.isPending}
                            onClick={() => suggestionMutation.mutate({ id: s.id, status: "rejected" })}
                          >
                            <X className="w-4 h-4 me-1.5" />
                            {lang === "ar" ? "رفض" : "Reject"}
                          </Button>
                        )}
                        {s.status !== "pending" && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={suggestionMutation.isPending}
                            onClick={() => suggestionMutation.mutate({ id: s.id, status: "pending" })}
                          >
                            {lang === "ar" ? "إعادة تعليق" : "Set Pending"}
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        )
      )}

      {/* Providers List */}
      {activeTab !== "suggestions" && (
        isLoading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground gap-2">
            <Loader2 className="w-5 h-5 animate-spin" />
            {lang === "ar" ? "جاري التحميل..." : "Loading..."}
          </div>
        ) : displayedProviders.length === 0 ? (
          <Card className="p-16 text-center border-dashed border-2">
            <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground/20" />
            <p className="text-muted-foreground font-medium">
              {lang === "ar" ? "لا يوجد مزودون في هذه الحالة" : "No providers in this status"}
            </p>
          </Card>
        ) : (
          <AnimatePresence mode="popLayout">
            <div className="space-y-4">
              {displayedProviders.map((provider: any, i: number) => (
                <motion.div
                  key={provider.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Card className="p-6">
                    <div className="flex flex-col md:flex-row justify-between gap-6">
                      {/* Provider Info */}
                      <div className="flex gap-4 flex-1 min-w-0">
                        <div className="w-16 h-16 shrink-0 rounded-2xl overflow-hidden bg-muted border border-border">
                          {provider.user?.avatarUrl ? (
                            <img src={provider.user.avatarUrl} alt={provider.user?.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-primary bg-primary/10">
                              {provider.user?.name?.[0] || "?"}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h3 className="font-bold text-lg">{provider.user?.name}</h3>
                            <StatusBadge status={provider.approvalStatus} lang={lang} />
                          </div>
                          <p className="text-primary font-medium text-sm mb-1">{provider.category}</p>
                          {provider.user?.city && (
                            <p className="text-xs text-muted-foreground">{provider.user.city}</p>
                          )}
                          {provider.bio && (
                            <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{provider.bio}</p>
                          )}
                          {/* Journey Progress */}
                          <div className="flex items-center gap-1.5 mt-3">
                            {(["pending", "approved", "verified"] as ApprovalStatus[]).map((step, idx) => {
                              const reached = provider.approvalStatus === "verified"
                                ? true
                                : provider.approvalStatus === "approved"
                                ? idx <= 1
                                : idx === 0;
                              return (
                                <React.Fragment key={step}>
                                  <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium ${reached && provider.approvalStatus !== "rejected" ? STATUS_META[step].color : "bg-muted text-muted-foreground"}`}>
                                    {STATUS_META[step].icon}
                                    <span className="hidden sm:inline">{lang === "ar" ? STATUS_META[step].labelAr : STATUS_META[step].labelEn}</span>
                                  </div>
                                  {idx < 2 && <div className={`h-px w-4 ${reached && provider.approvalStatus !== "rejected" ? "bg-primary" : "bg-border"}`} />}
                                </React.Fragment>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {provider.approvalStatus === "pending" && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-green-500 text-green-600 hover:bg-green-50"
                              onClick={() => handleStatus(provider.id, "approved")}
                              disabled={approveMutation.isPending}
                            >
                              <CheckCircle2 className="w-4 h-4 me-1.5" />
                              {t("approve")}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-red-500 text-red-600 hover:bg-red-50"
                              onClick={() => handleStatus(provider.id, "rejected")}
                              disabled={approveMutation.isPending}
                            >
                              <ShieldX className="w-4 h-4 me-1.5" />
                              {t("reject")}
                            </Button>
                          </>
                        )}
                        {provider.approvalStatus === "approved" && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-red-500 text-red-600 hover:bg-red-50"
                            onClick={() => handleStatus(provider.id, "rejected")}
                            disabled={approveMutation.isPending}
                          >
                            <ShieldX className="w-4 h-4 me-1.5" />
                            {lang === "ar" ? "سحب الموافقة" : "Revoke"}
                          </Button>
                        )}
                        {provider.approvalStatus === "verified" && (
                          <span className="text-xs text-blue-600 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-full font-semibold flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            {lang === "ar" ? "مجاز بإتمام حجز" : "Verified via completed booking"}
                          </span>
                        )}
                        {provider.approvalStatus === "rejected" && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-green-500 text-green-600 hover:bg-green-50"
                            onClick={() => handleStatus(provider.id, "approved")}
                            disabled={approveMutation.isPending}
                          >
                            <CheckCircle2 className="w-4 h-4 me-1.5" />
                            {lang === "ar" ? "إعادة قبول" : "Re-approve"}
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        )
      )}
    </div>
  );
}
