import { useAppStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import { Card, Badge } from "@/components/ui/shared";
import { format } from "date-fns";
import { ar, enUS } from "date-fns/locale";
import { useGetBookings } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";

export default function Bookings() {
  const { lang } = useAppStore();
  const t = useTranslation(lang);
  const { data: bookings = [], isLoading } = useGetBookings();

  if (isLoading) return <div className="p-10 text-center animate-pulse">Loading bookings...</div>;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">{t("bookings")}</h1>

      {bookings.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground">
          You have no bookings yet.
        </Card>
      ) : (
        <div className="space-y-4">
          {bookings.map(booking => (
            <Card key={booking.id} className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex gap-4 items-center">
                <div className="w-16 h-16 rounded-xl bg-muted overflow-hidden shrink-0 border border-border">
                  <img src={booking.provider?.user?.avatarUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`} alt="" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{booking.provider?.user?.name || booking.client?.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    {format(new Date(booking.scheduledDate), "PPPP", { locale: lang === "ar" ? ar : enUS })}
                  </p>
                  <Badge variant={booking.status === "confirmed" ? "success" : booking.status === "pending" ? "warning" : "default"}>
                    {t(`status_${booking.status}` as any)}
                  </Badge>
                </div>
              </div>
              <div className="text-start md:text-end w-full md:w-auto border-t md:border-t-0 border-border pt-4 md:pt-0 mt-2 md:mt-0">
                <p className="text-sm text-muted-foreground uppercase mb-1">Total Price</p>
                <p className="text-2xl font-bold text-primary">{formatCurrency(booking.totalPrice || 0, lang)}</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
