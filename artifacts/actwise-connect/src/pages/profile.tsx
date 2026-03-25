import { useState, useRef } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  User as UserIcon, Mail, Phone, MapPin, Settings, History,
  Camera, Pencil, Save, X, Loader2, CheckCircle2, ShieldCheck,
} from "lucide-react";
import { useAppStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import { Card, Button, Input } from "@/components/ui/shared";
import { useUpdateUser } from "@workspace/api-client-react";

export default function Profile() {
  const [, setLocation] = useLocation();
  const { lang, user, updateUser, logout } = useAppStore();
  const t = useTranslation(lang);
  const updateMutation = useUpdateUser();

  const [editMode, setEditMode] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    city: user?.city || "",
    avatarUrl: user?.avatarUrl || "",
  });
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!user) {
    setLocation("/login");
    return null;
  }

  const displayAvatar = avatarPreview || form.avatarUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`;

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert(lang === "ar" ? "الحجم الأقصى للصورة هو 2MB" : "Max image size is 2MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setAvatarPreview(dataUrl);
      setForm((f) => ({ ...f, avatarUrl: dataUrl }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    updateMutation.mutate(
      { id: user.id, data: { name: form.name, phone: form.phone, city: form.city, avatarUrl: form.avatarUrl } },
      {
        onSuccess: (updated) => {
          updateUser({ name: updated.name, phone: updated.phone ?? undefined, city: updated.city ?? undefined, avatarUrl: updated.avatarUrl ?? undefined });
          setSaved(true);
          setTimeout(() => {
            setSaved(false);
            setEditMode(false);
            setAvatarPreview(null);
          }, 1500);
        },
      }
    );
  };

  const handleCancel = () => {
    setForm({ name: user.name, phone: user.phone || "", city: user.city || "", avatarUrl: user.avatarUrl || "" });
    setAvatarPreview(null);
    setEditMode(false);
  };

  const handleLogout = () => { logout(); setLocation("/"); };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">{t("profile")}</h1>
        <Button variant="outline" onClick={handleLogout} className="text-destructive border-destructive/30 hover:bg-destructive/5">
          {t("logout")}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Avatar Card */}
        <Card className="p-8 col-span-1 flex flex-col items-center text-center space-y-5">
          {/* Avatar with upload button */}
          <div className="relative group">
            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-primary/20 bg-muted shadow-xl">
              <img
                src={displayAvatar}
                alt={user.name}
                className="w-full h-full object-cover"
              />
            </div>
            {editMode && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 rounded-full bg-black/50 flex flex-col items-center justify-center gap-1 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <Camera className="w-6 h-6" />
                <span className="text-xs font-semibold">
                  {lang === "ar" ? "تغيير" : "Change"}
                </span>
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
          {editMode && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 text-sm text-primary font-semibold hover:underline"
            >
              <Camera className="w-4 h-4" />
              {lang === "ar" ? "تغيير صورة الحساب" : "Change Profile Photo"}
            </button>
          )}

          <div>
            <h2 className="text-2xl font-bold">{user.name}</h2>
            <span className="inline-flex items-center gap-1.5 mt-1 text-sm bg-primary/10 text-primary font-semibold px-3 py-1 rounded-full">
              {user.role === "provider" ? t("role_provider") : user.role === "client" ? t("role_client") : "Admin"}
            </span>
          </div>

          {user.isVerified && (
            <div className="flex items-center gap-2 text-green-600 text-sm font-semibold bg-green-50 px-4 py-2 rounded-full border border-green-200">
              <ShieldCheck className="w-4 h-4" />
              {lang === "ar" ? "حساب موثق" : "Verified Account"}
            </div>
          )}

          <div className="w-full pt-4 border-t border-border text-sm text-muted-foreground space-y-1">
            <p>{lang === "ar" ? "عضو منذ" : "Member since"}</p>
            <p className="font-semibold text-foreground">
              {new Date(user.createdAt).toLocaleDateString(lang === "ar" ? "ar-SD" : "en-US", { year: "numeric", month: "long" })}
            </p>
          </div>
        </Card>

        {/* Edit Info Card */}
        <Card className="p-8 col-span-1 md:col-span-2 space-y-6">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <h3 className="text-xl font-bold">
              {lang === "ar" ? "المعلومات الشخصية" : "Personal Information"}
            </h3>
            {!editMode ? (
              <Button size="sm" variant="outline" onClick={() => setEditMode(true)} className="gap-2">
                <Pencil className="w-4 h-4" />
                {lang === "ar" ? "تعديل" : "Edit"}
              </Button>
            ) : null}
          </div>

          <AnimatePresence mode="wait">
            {saved ? (
              <motion.div
                key="saved"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="py-12 flex flex-col items-center gap-3"
              >
                <CheckCircle2 className="w-14 h-14 text-green-500" />
                <p className="text-lg font-bold">
                  {lang === "ar" ? "تم حفظ التغييرات!" : "Changes saved!"}
                </p>
              </motion.div>
            ) : editMode ? (
              <motion.div
                key="edit"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="text-sm font-semibold mb-1.5 block">
                      {t("name")}
                    </label>
                    <Input
                      icon={<UserIcon className="w-4 h-4" />}
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder={lang === "ar" ? "اسمك الكامل" : "Your full name"}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold mb-1.5 block">
                      {t("email")}
                    </label>
                    <div className="flex items-center gap-2 bg-muted border-2 border-border rounded-xl px-4 py-3 text-muted-foreground text-sm">
                      <Mail className="w-4 h-4 shrink-0" />
                      {user.email}
                      <span className="text-xs ms-auto bg-background px-2 py-0.5 rounded-lg border">
                        {lang === "ar" ? "لا يمكن تعديله" : "Cannot change"}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-semibold mb-1.5 block">
                      {t("city")}
                    </label>
                    <Input
                      icon={<MapPin className="w-4 h-4" />}
                      value={form.city}
                      onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                      placeholder={lang === "ar" ? "مدينتك" : "Your city"}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold mb-1.5 block">
                      {lang === "ar" ? "رقم الهاتف" : "Phone Number"}
                    </label>
                    <Input
                      icon={<Phone className="w-4 h-4" />}
                      value={form.phone}
                      onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                      placeholder={lang === "ar" ? "رقم هاتفك" : "Your phone"}
                      type="tel"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button
                    variant="outline"
                    onClick={handleCancel}
                    disabled={updateMutation.isPending}
                    className="flex-1 gap-2"
                  >
                    <X className="w-4 h-4" />
                    {lang === "ar" ? "إلغاء" : "Cancel"}
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={updateMutation.isPending}
                    className="flex-1 gap-2"
                  >
                    {updateMutation.isPending ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> {lang === "ar" ? "جاري الحفظ..." : "Saving..."}</>
                    ) : (
                      <><Save className="w-4 h-4" /> {lang === "ar" ? "حفظ التغييرات" : "Save Changes"}</>
                    )}
                  </Button>
                </div>
                {updateMutation.isError && (
                  <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-xl">
                    {lang === "ar" ? "حدث خطأ أثناء الحفظ. حاول مجدداً." : "Error saving changes. Please try again."}
                  </p>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-5"
              >
                {[
                  { label: t("name"), icon: <UserIcon className="w-4 h-4" />, value: user.name },
                  { label: t("email"), icon: <Mail className="w-4 h-4" />, value: user.email },
                  { label: t("city"), icon: <MapPin className="w-4 h-4" />, value: user.city || (lang === "ar" ? "غير محدد" : "Not set") },
                  { label: lang === "ar" ? "رقم الهاتف" : "Phone", icon: <Phone className="w-4 h-4" />, value: user.phone || (lang === "ar" ? "غير محدد" : "Not set") },
                ].map(({ label, icon, value }) => (
                  <div key={label}>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">{label}</label>
                    <div className="flex items-center gap-2 bg-muted/60 p-3 rounded-xl text-sm font-medium">
                      <span className="text-primary">{icon}</span>
                      {value}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link href="/bookings">
          <Card className="p-6 flex items-center gap-4 hover:border-primary cursor-pointer transition-all hover:shadow-md group">
            <div className="p-4 bg-primary/10 text-primary rounded-2xl group-hover:scale-110 transition-transform">
              <History className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-lg">{t("bookings")}</h4>
              <p className="text-muted-foreground text-sm">
                {lang === "ar" ? "عرض حجوزاتك الماضية والقادمة" : "View your past and upcoming bookings"}
              </p>
            </div>
          </Card>
        </Link>

        {user.role === "client" && (
          <Link href="/requests">
            <Card className="p-6 flex items-center gap-4 hover:border-primary cursor-pointer transition-all hover:shadow-md group">
              <div className="p-4 bg-orange-100 text-orange-600 rounded-2xl group-hover:scale-110 transition-transform">
                <Pencil className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-lg">{t("requests")}</h4>
                <p className="text-muted-foreground text-sm">
                  {lang === "ar" ? "طلباتك المنشورة وإدارتها" : "Manage your posted requests"}
                </p>
              </div>
            </Card>
          </Link>
        )}

        {user.role === "admin" && (
          <Link href="/admin">
            <Card className="p-6 flex items-center gap-4 hover:border-primary cursor-pointer transition-all hover:shadow-md group">
              <div className="p-4 bg-secondary/10 text-secondary rounded-2xl group-hover:scale-110 transition-transform">
                <Settings className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-lg">{t("admin")}</h4>
                <p className="text-muted-foreground text-sm">
                  {lang === "ar" ? "إدارة المستخدمين والطلبات" : "Manage users and approvals"}
                </p>
              </div>
            </Card>
          </Link>
        )}
      </div>
    </div>
  );
}
