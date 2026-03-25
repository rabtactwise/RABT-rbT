import { Link } from "wouter";
import { Star, MapPin, Briefcase } from "lucide-react";
import { useAppStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import { Card, Badge, Input } from "@/components/ui/shared";
import { useGetProviders } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";

export default function Providers() {
  const { lang } = useAppStore();
  const t = useTranslation(lang);
  const { data: providers = [], isLoading } = useGetProviders();

  return (
    <div className="space-y-8">
      <div className="bg-secondary text-secondary-foreground p-8 rounded-3xl relative overflow-hidden">
        <div className="absolute -end-20 -top-20 w-64 h-64 bg-primary/20 blur-[100px] rounded-full" />
        <h1 className="text-3xl font-bold mb-2 relative z-10">{t("featured_providers")}</h1>
        <p className="text-secondary-foreground/70 mb-6 relative z-10 max-w-lg">
          {lang === "ar" ? "ابحث وقارن واحجز أفضل مزودي الخدمات لمشروعك القادم." : "Find, compare, and book the best service providers for your next project."}
        </p>
        <div className="max-w-md relative z-10">
          <Input placeholder={t("search_placeholder")} className="bg-white/10 text-white border-white/20 placeholder:text-white/50" />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-80 bg-muted animate-pulse rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {providers.map(provider => (
            <Link key={provider.id} href={`/providers/${provider.id}`}>
              <Card className="overflow-hidden hover:-translate-y-1 hover:shadow-xl transition-all duration-300 cursor-pointer group h-full flex flex-col border-border/60 hover:border-primary/50">
                <div className="p-6 flex flex-col items-center text-center relative border-b border-border/50 bg-gradient-to-b from-muted/50 to-transparent">
                  <div className="absolute top-4 end-4 flex items-center gap-1 bg-background shadow-sm px-2 py-1 rounded-lg text-sm font-bold">
                    <Star className="w-4 h-4 fill-orange-400 text-orange-400" />
                    {provider.rating?.toFixed(1) || "New"}
                  </div>
                  <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-background shadow-lg mb-4 mt-2">
                    <img src={provider.user?.avatarUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`} alt={provider.user?.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                  </div>
                  <h3 className="font-bold text-xl mb-1">{provider.user?.name}</h3>
                  <Badge variant="default" className="bg-primary/10 text-primary border-primary/20">{provider.category}</Badge>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4 bg-card">
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" /> {provider.city}</div>
                    <div className="flex items-center gap-2"><Briefcase className="w-4 h-4 text-primary" /> {provider.experienceYears} {t("experience")}</div>
                  </div>
                  <div className="pt-4 border-t border-border flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase">{t("price_per_hour")}</p>
                      <p className="font-bold text-lg text-foreground">{formatCurrency(provider.pricePerHour || 0, lang)}</p>
                    </div>
                    <div className="text-primary font-semibold text-sm hover:underline">{t("book_now")}</div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
