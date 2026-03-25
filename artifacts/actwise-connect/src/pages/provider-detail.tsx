import { useRoute } from "wouter";
import { Star, MapPin, CheckCircle, CalendarDays, MessageSquare } from "lucide-react";
import { useAppStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import { Card, Button, Badge } from "@/components/ui/shared";
import { useGetProviderById, useGetProviderReviews } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";

export default function ProviderDetail() {
  const [, params] = useRoute("/providers/:id");
  const id = Number(params?.id);
  
  const { lang } = useAppStore();
  const t = useTranslation(lang);
  
  const { data: provider, isLoading } = useGetProviderById(id);
  const { data: reviews = [] } = useGetProviderReviews(id);

  if (isLoading || !provider) return <div className="p-20 text-center animate-pulse">Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header Profile Card */}
      <Card className="overflow-hidden border-0 shadow-2xl">
        <div className="h-48 bg-gradient-to-r from-secondary to-primary/80 relative">
          <div className="absolute inset-0 bg-black/20" />
        </div>
        <div className="px-8 pb-8 relative">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-end -mt-16 mb-6">
            <div className="w-32 h-32 rounded-3xl overflow-hidden border-4 border-card shadow-xl bg-card">
              <img src={provider.user?.avatarUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`} alt={provider.user?.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-3xl font-bold">{provider.user?.name}</h1>
                {provider.approvalStatus === "approved" && <CheckCircle className="w-6 h-6 text-green-500" />}
              </div>
              <p className="text-lg text-muted-foreground font-medium mb-2">{provider.category}</p>
              <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
                <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900/30">
                  <Star className="w-3.5 h-3.5 inline me-1 fill-current" /> {provider.rating?.toFixed(1) || "New"} ({provider.reviewCount} {t("reviews")})
                </Badge>
                <span className="flex items-center gap-1 text-muted-foreground"><MapPin className="w-4 h-4" /> {provider.city}</span>
              </div>
            </div>
            <div className="w-full md:w-auto flex flex-col gap-3 shrink-0">
              <div className="bg-muted px-6 py-3 rounded-2xl text-center">
                <p className="text-xs text-muted-foreground uppercase mb-0.5">{t("price_per_hour")}</p>
                <p className="text-2xl font-bold text-primary">{formatCurrency(provider.pricePerHour || 0, lang)}</p>
              </div>
              <Button size="lg" className="w-full shadow-primary/30"><CalendarDays className="w-5 h-5 me-2"/> {t("book_now")}</Button>
              <Button variant="outline" className="w-full"><MessageSquare className="w-5 h-5 me-2"/> Send Message</Button>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="md:col-span-2 space-y-8">
          <section>
            <h2 className="text-2xl font-bold mb-4">{t("bio")}</h2>
            <Card className="p-6">
              <p className="text-muted-foreground leading-relaxed">
                {lang === "ar" ? provider.bioAr || provider.bio : provider.bio}
              </p>
            </Card>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">{t("portfolio")}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {provider.portfolioImages?.length ? provider.portfolioImages.map((img, i) => (
                <div key={i} className="aspect-square rounded-2xl overflow-hidden bg-muted border border-border shadow-sm hover:shadow-md transition-shadow">
                  <img src={img} alt={`Portfolio ${i}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                </div>
              )) : (
                <div className="col-span-full p-8 text-center text-muted-foreground border-2 border-dashed rounded-2xl">No portfolio items added yet.</div>
              )}
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">{t("reviews")}</h2>
            <div className="space-y-4">
              {reviews.length ? reviews.map(review => (
                <Card key={review.id} className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 rounded-full bg-muted overflow-hidden">
                      <img src={review.client?.avatarUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">{review.client?.name}</h4>
                      <div className="flex text-orange-400">
                        {Array.from({length: 5}).map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? "fill-current" : "text-muted opacity-30"}`} />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-muted-foreground text-sm">{review.comment}</p>
                </Card>
              )) : (
                <p className="text-muted-foreground italic">No reviews yet.</p>
              )}
            </div>
          </section>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="font-bold text-lg mb-4">{t("skills")}</h3>
            <div className="flex flex-wrap gap-2">
              {provider.skills?.map(skill => (
                <Badge key={skill} className="bg-primary/5 text-primary border border-primary/20">{skill}</Badge>
              )) || <span className="text-muted-foreground text-sm">Not specified</span>}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-bold text-lg mb-4">Verification Info</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Identity Verified</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Phone Number Verified</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Email Verified</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
