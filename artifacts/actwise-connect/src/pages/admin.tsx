import { useAppStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import { Card, Button, Badge } from "@/components/ui/shared";
import { useAdminGetPendingProviders, useAdminApproveProvider } from "@workspace/api-client-react";

export default function AdminDashboard() {
  const { lang, user } = useAppStore();
  const t = useTranslation(lang);
  const { data: pendingProviders = [], refetch } = useAdminGetPendingProviders();
  const approveMutation = useAdminApproveProvider();

  if (user?.role !== "admin") {
    return <div className="p-10 text-center text-destructive font-bold">Access Denied. Admins only.</div>;
  }

  const handleStatus = (id: number, status: "approved" | "rejected") => {
    approveMutation.mutate(
      { id, data: { status } },
      { onSuccess: () => refetch() }
    );
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="bg-secondary text-secondary-foreground p-8 rounded-3xl">
        <h1 className="text-3xl font-bold">{t("admin")}</h1>
        <p className="text-secondary-foreground/70 mt-2">Manage platform users and service providers.</p>
      </div>

      <section>
        <h2 className="text-2xl font-bold mb-6">{t("pending_approvals")}</h2>
        {pendingProviders.length === 0 ? (
          <Card className="p-8 text-center text-muted-foreground border-dashed border-2">
            No pending approvals at the moment.
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {pendingProviders.map(provider => (
              <Card key={provider.id} className="p-6 flex flex-col md:flex-row justify-between gap-6">
                <div className="flex gap-4">
                  <div className="w-16 h-16 bg-muted rounded-xl border"></div>
                  <div>
                    <h3 className="font-bold text-lg">{provider.user?.name}</h3>
                    <p className="text-primary font-medium text-sm">{provider.category}</p>
                    <p className="text-sm text-muted-foreground mt-2 max-w-lg">{provider.bio}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Button variant="outline" className="border-green-500 text-green-600 hover:bg-green-50" onClick={() => handleStatus(provider.id, "approved")} disabled={approveMutation.isPending}>
                    {t("approve")}
                  </Button>
                  <Button variant="outline" className="border-red-500 text-red-600 hover:bg-red-50" onClick={() => handleStatus(provider.id, "rejected")} disabled={approveMutation.isPending}>
                    {t("reject")}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
