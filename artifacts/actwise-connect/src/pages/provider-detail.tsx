import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import {
  Star, MapPin, CheckCircle, CalendarDays, MessageSquare,
  ShieldCheck, Clock, Loader2, ChevronRight, Briefcase, BadgeCheck
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format, addDays } from "date-fns";
import { ar, enUS } from "date-fns/locale";
import { useAppStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import { Card, Button, Badge, Dialog, Input } from "@/components/ui/shared";
import {
  useGetProviderById,
  useGetProviderReviews,
  useCreateBooking,
  useSendMessage,
} from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";

type ApprovalStatus = "pending" | "approved" | "rejected" | "verified";

function ProviderStatusBadge({ status, lang }: { status: ApprovalStatus; lang: "ar" | "en" }) {
  if (status === "verified") return (
    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-full">
      <ShieldCheck className="w-4 h-4" />
      {lang === "ar" ? "مجاز" : "Verified"}
    </span>
  );
  if (status === "approved") return (
    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-green-700 bg-green-50 border border-green-200 px-3 py-1.5 rounded-full">
      <CheckCircle className="w-4 h-4" />
      {lang === "ar" ? "تمت الموافقة" : "Approved"}
    </span>
  );
  if (status === "pending") return (
    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-700 bg-orange-50 border border-orange-200 px-3 py-1.5 rounded-full">
      <Clock className="w-4 h-4" />
      {lang === "ar" ? "في الانتظار" : "Pending"}
    </span>
  );
  return null;
}

export default function ProviderDetail() {
  const [, params] = useRoute("/providers/:id");
  const [, setLocation] = useLocation();
  const id = Number(params?.id);

  const { lang, user } = useAppStore();
  const t = useTranslation(lang);

  const { data: provider, isLoading } = useGetProviderById(id);
  const { data: reviews = [] } = useGetProviderReviews(id);
  const createBookingMutation = useCreateBooking();
  const sendMessageMutation = useSendMessage();

  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingDone, setBookingDone] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    scheduledDate: format(addDays(new Date(), 1), "yyyy-MM-dd"),
    notes: "",
    totalPrice: "",
  });

  const [msgOpen, setMsgOpen] = useState(false);
  const [msgText, setMsgText] = useState("");
  const [msgDone, setMsgDone] = useState(false);

  if (isLoading || !provider) {
    return (
      <div className="flex items-center justify-center py-32 text-muted-foreground gap-2">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { setBookingOpen(false); setLocation("/login"); return; }
    createBookingMutation.mutate(
      {
        data: {
          providerId: provider.id,
          scheduledDate: new Date(bookingForm.scheduledDate).toISOString(),
          totalPrice: bookingForm.totalPrice ? Number(bookingForm.totalPrice) : undefined,
          notes: bookingForm.notes || undefined,
        },
      },
      {
        onSuccess: () => {
          setBookingDone(true);
          setTimeout(() => { setBookingOpen(false); setBookingDone(false); }, 2000);
        },
      }
    );
  };

  const handleSendMessage = () => {
    if (!user) { setMsgOpen(false); setLocation("/login"); return; }
    if (!msgText.trim()) return;
    sendMessageMutation.mutate(
      { data: { recipientId: provider.userId, content: msgText } },
      {
        onSuccess: () => {
          setMsgDone(true);
          setTimeout(() => {
            setMsgOpen(false);
            setMsgDone(false);
            setMsgText("");
            setLocation("/messages");
          }, 1500);
        },
      }
    );
  };

  const approvalStatus = provider.approvalStatus as ApprovalStatus;

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Header Profile Card */}
      <Card className="overflow-hidden border-0 shadow-2xl">
        <div className="h-48 bg-gradient-to-r from-secondary to-primary/80 relative">
          <div className="absolute inset-0 bg-black/20" />
        </div>
        <div className="px-6 md:px-8 pb-8 relative">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-end -mt-16 mb-6">
            <div className="w-32 h-32 rounded-3xl overflow-hidden border-4 border-card shadow-xl bg-card shrink-0">
              <img
                src={provider.user?.avatarUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`}
                alt={provider.user?.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold">{provider.user?.name}</h1>
                <ProviderStatusBadge status={approvalStatus} lang={lang} />
              </div>
              <p className="text-lg text-muted-foreground font-medium mb-2">{provider.category}</p>
              <div className="flex flex-wrap items-center gap-3 text-sm font-medium">
                <span className="inline-flex items-center gap-1.5 bg-orange-50 text-orange-700 border border-orange-200 px-3 py-1 rounded-full">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  {provider.rating?.toFixed(1) || (lang === "ar" ? "جديد" : "New")}
                  <span className="text-orange-500/60">({provider.reviewCount} {t("reviews")})</span>
                </span>
                {provider.city && (
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <MapPin className="w-4 h-4 text-primary" /> {provider.city}
                  </span>
                )}
                {provider.experienceYears > 0 && (
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Briefcase className="w-4 h-4 text-primary" /> {provider.experienceYears} {t("experience")}
                  </span>
                )}
              </div>
            </div>
            {/* Price + Buttons */}
            <div className="w-full md:w-auto flex flex-col gap-3 shrink-0">
              <div className="bg-muted px-6 py-3 rounded-2xl text-center border border-border">
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">{t("price_per_hour")}</p>
                <p className="text-2xl font-bold text-primary">{formatCurrency(provider.pricePerHour || 0, lang)}</p>
              </div>
              <Button
                size="lg"
                className="w-full shadow-primary/30 gap-2"
                onClick={() => user ? setBookingOpen(true) : setLocation("/login")}
              >
                <CalendarDays className="w-5 h-5" />
                {t("book_now")}
              </Button>
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={() => user ? setMsgOpen(true) : setLocation("/login")}
              >
                <MessageSquare className="w-5 h-5" />
                {lang === "ar" ? "إرسال رسالة" : "Send Message"}
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="md:col-span-2 space-y-8">
          {provider.bio && (
            <section>
              <h2 className="text-2xl font-bold mb-4">{t("bio")}</h2>
              <Card className="p-6">
                <p className="text-muted-foreground leading-relaxed text-base">
                  {lang === "ar" ? provider.bioAr || provider.bio : provider.bio}
                </p>
              </Card>
            </section>
          )}

          {provider.portfolioImages?.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold mb-4">{t("portfolio")}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {provider.portfolioImages.map((img: string, i: number) => (
                  <div key={i} className="aspect-square rounded-2xl overflow-hidden bg-muted border border-border shadow-sm hover:shadow-md transition-shadow">
                    <img src={img} alt={`Portfolio ${i + 1}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                  </div>
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="text-2xl font-bold mb-4">{t("reviews")}</h2>
            {reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((review: any) => (
                  <Card key={review.id} className="p-6">
                    <div className="flex items-center gap-4 mb-3">
                      <div className="w-10 h-10 rounded-full bg-muted overflow-hidden border border-border">
                        <img
                          src={review.client?.avatarUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm">{review.client?.name}</h4>
                        <div className="flex text-orange-400 mt-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? "fill-current" : "text-muted opacity-30"}`} />
                          ))}
                        </div>
                      </div>
                    </div>
                    <p className="text-muted-foreground text-sm leading-relaxed">{review.comment}</p>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center border-dashed border-2 text-muted-foreground">
                {lang === "ar" ? "لا توجد تقييمات بعد" : "No reviews yet"}
              </Card>
            )}
          </section>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {provider.skills?.length > 0 && (
            <Card className="p-6">
              <h3 className="font-bold text-lg mb-4">{t("skills")}</h3>
              <div className="flex flex-wrap gap-2">
                {provider.skills.map((skill: string) => (
                  <Badge key={skill} className="bg-primary/5 text-primary border border-primary/20">{skill}</Badge>
                ))}
              </div>
            </Card>
          )}

          {/* Status Journey */}
          <Card className="p-6">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <BadgeCheck className="w-5 h-5 text-primary" />
              {lang === "ar" ? "مستوى الثقة" : "Trust Level"}
            </h3>
            <div className="space-y-3">
              {[
                {
                  status: "pending" as ApprovalStatus,
                  icon: <Clock className="w-4 h-4" />,
                  labelAr: "التقديم للمنصة",
                  labelEn: "Platform Registration",
                  descAr: "تسجيل كمزود خدمة",
                  descEn: "Registered as a provider",
                },
                {
                  status: "approved" as ApprovalStatus,
                  icon: <CheckCircle className="w-4 h-4" />,
                  labelAr: "موافقة الإدارة",
                  labelEn: "Admin Approval",
                  descAr: "تمت مراجعة الملف والموافقة",
                  descEn: "Profile reviewed and approved",
                },
                {
                  status: "verified" as ApprovalStatus,
                  icon: <ShieldCheck className="w-4 h-4" />,
                  labelAr: "مجاز (أكمل حجزاً)",
                  labelEn: "Verified (Completed booking)",
                  descAr: "أكمل خدمة فعلية بنجاح",
                  descEn: "Successfully completed a service",
                },
              ].map((step) => {
                const reached =
                  approvalStatus === "verified" ? true
                  : approvalStatus === "approved" ? step.status !== "verified"
                  : step.status === "pending";
                return (
                  <div key={step.status} className={`flex items-start gap-3 p-3 rounded-xl transition-all ${reached && approvalStatus !== "rejected" ? "bg-primary/5 border border-primary/15" : "opacity-40"}`}>
                    <span className={`p-1.5 rounded-full shrink-0 ${reached && approvalStatus !== "rejected" ? "bg-primary text-white" : "bg-muted text-muted-foreground"}`}>
                      {step.icon}
                    </span>
                    <div>
                      <p className="font-semibold text-sm">{lang === "ar" ? step.labelAr : step.labelEn}</p>
                      <p className="text-xs text-muted-foreground">{lang === "ar" ? step.descAr : step.descEn}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      {/* Booking Dialog */}
      <Dialog isOpen={bookingOpen} onClose={() => !createBookingMutation.isPending && setBookingOpen(false)} title={lang === "ar" ? "حجز خدمة" : "Book Service"}>
        {bookingDone ? (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="py-10 flex flex-col items-center gap-4 text-center">
            <CheckCircle className="w-16 h-16 text-green-500" />
            <h3 className="text-xl font-bold">{lang === "ar" ? "تم إرسال طلب الحجز!" : "Booking request sent!"}</h3>
            <p className="text-muted-foreground text-sm">{lang === "ar" ? "سيتواصل معك المزود قريباً لتأكيد الموعد" : "The provider will contact you to confirm"}</p>
          </motion.div>
        ) : (
          <form onSubmit={handleBook} className="space-y-5 mt-2">
            <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-2xl">
              <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-border shrink-0">
                <img src={provider.user?.avatarUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`} alt={provider.user?.name} className="w-full h-full object-cover" />
              </div>
              <div>
                <p className="font-bold">{provider.user?.name}</p>
                <p className="text-sm text-primary">{provider.category}</p>
                <p className="text-sm font-semibold mt-0.5">{formatCurrency(provider.pricePerHour || 0, lang)} <span className="text-muted-foreground font-normal text-xs">/ {lang === "ar" ? "ساعة" : "hr"}</span></p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5">{lang === "ar" ? "تاريخ الموعد" : "Scheduled Date"} <span className="text-destructive">*</span></label>
              <input
                type="date"
                required
                min={format(addDays(new Date(), 1), "yyyy-MM-dd")}
                value={bookingForm.scheduledDate}
                onChange={e => setBookingForm(f => ({ ...f, scheduledDate: e.target.value }))}
                className="w-full bg-background border-2 border-border text-foreground rounded-xl px-4 py-3 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5">
                {lang === "ar" ? "المبلغ المتفق عليه" : "Agreed Price"} <span className="text-muted-foreground font-normal text-xs">(SDG)</span>
              </label>
              <Input
                type="number"
                placeholder={provider.pricePerHour ? String(provider.pricePerHour) : "0"}
                value={bookingForm.totalPrice}
                onChange={e => setBookingForm(f => ({ ...f, totalPrice: e.target.value }))}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5">{lang === "ar" ? "ملاحظات" : "Notes"}</label>
              <textarea
                placeholder={lang === "ar" ? "أي تفاصيل إضافية تريد مشاركتها..." : "Any additional details..."}
                value={bookingForm.notes}
                onChange={e => setBookingForm(f => ({ ...f, notes: e.target.value }))}
                className="w-full bg-background border-2 border-border text-foreground rounded-xl px-4 py-3 min-h-[80px] focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none text-sm"
              />
            </div>

            <div className="flex gap-3 pt-1">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setBookingOpen(false)} disabled={createBookingMutation.isPending}>
                {lang === "ar" ? "إلغاء" : "Cancel"}
              </Button>
              <Button type="submit" className="flex-1 gap-2" disabled={createBookingMutation.isPending}>
                {createBookingMutation.isPending ? (
                  <><Loader2 className="w-4 h-4 animate-spin" />{lang === "ar" ? "جاري الإرسال..." : "Sending..."}</>
                ) : (
                  <><CalendarDays className="w-4 h-4" />{t("book_now")}</>
                )}
              </Button>
            </div>
          </form>
        )}
      </Dialog>

      {/* Message Dialog */}
      <Dialog isOpen={msgOpen} onClose={() => !sendMessageMutation.isPending && setMsgOpen(false)} title={lang === "ar" ? `رسالة لـ ${provider.user?.name}` : `Message ${provider.user?.name}`}>
        {msgDone ? (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="py-10 flex flex-col items-center gap-4 text-center">
            <MessageSquare className="w-16 h-16 text-primary" />
            <h3 className="text-xl font-bold">{lang === "ar" ? "تم إرسال الرسالة!" : "Message sent!"}</h3>
            <p className="text-muted-foreground text-sm">{lang === "ar" ? "جاري فتح المحادثة..." : "Opening conversation..."}</p>
          </motion.div>
        ) : (
          <div className="space-y-4 mt-2">
            <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-2xl">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-border shrink-0">
                <img src={provider.user?.avatarUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`} alt={provider.user?.name} className="w-full h-full object-cover" />
              </div>
              <div>
                <p className="font-bold">{provider.user?.name}</p>
                <p className="text-sm text-muted-foreground">{provider.category}</p>
              </div>
            </div>

            <textarea
              autoFocus
              placeholder={lang === "ar" ? "اكتب رسالتك هنا..." : "Write your message here..."}
              value={msgText}
              onChange={e => setMsgText(e.target.value)}
              className="w-full bg-background border-2 border-border text-foreground rounded-xl px-4 py-3 min-h-[120px] focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none"
            />

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setMsgOpen(false)} disabled={sendMessageMutation.isPending}>
                {lang === "ar" ? "إلغاء" : "Cancel"}
              </Button>
              <Button className="flex-1 gap-2" onClick={handleSendMessage} disabled={sendMessageMutation.isPending || !msgText.trim()}>
                {sendMessageMutation.isPending ? (
                  <><Loader2 className="w-4 h-4 animate-spin" />{lang === "ar" ? "جاري الإرسال..." : "Sending..."}</>
                ) : (
                  <><MessageSquare className="w-4 h-4" />{t("send")}</>
                )}
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
