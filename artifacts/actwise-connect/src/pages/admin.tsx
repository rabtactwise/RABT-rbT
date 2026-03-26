import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck, ShieldX, Clock, CheckCircle2, Users,
  ChevronDown, Loader2, ShieldAlert
} from "lucide-react";
import { useAppStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import { Card, Button } from "@/components/ui/shared";
import {
  useAdminGetPendingProviders,
  useAdminApproveProvider,
  customFetch,
} from "@workspace/api-client-react";
import { useQuery } from "@tanstack/react-query";

type ApprovalStatus = "pending" | "approved" | "rejected" | "verified";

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

export default function AdminDashboard() {
  const { lang, user } = useAppStore();
  const t = useTranslation(lang);
  const [activeTab, setActiveTab] = useState<"pending" | "all">("pending");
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
      <div className="flex items-center gap-3 border-b border-border pb-1">
        {[
          { key: "pending", labelAr: "طلبات الانضمام", labelEn: "Pending Requests" },
          { key: "all",     labelAr: "جميع المزودين", labelEn: "All Providers" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => { setActiveTab(tab.key as any); if (tab.key === "all") setFilterStatus(""); }}
            className={`px-5 py-2.5 font-semibold text-sm rounded-t-xl transition-all ${
              activeTab === tab.key
                ? "bg-primary text-white"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {lang === "ar" ? tab.labelAr : tab.labelEn}
            {tab.key === "pending" && pendingProviders.length > 0 && (
              <span className="ms-2 bg-white/30 text-xs px-1.5 py-0.5 rounded-full">
                {pendingProviders.length}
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

      {/* Providers List */}
      {isLoading ? (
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
      )}
    </div>
  );
}


