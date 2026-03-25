import { useAppStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import { Card, Button, Input } from "@/components/ui/shared";
import { User as UserIcon, Mail, Phone, MapPin, Settings, History } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function Profile() {
  const [, setLocation] = useLocation();
  const { lang, user, logout } = useAppStore();
  const t = useTranslation(lang);

  if (!user) {
    setLocation("/login");
    return null;
  }

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">{t("profile")}</h1>
        <Button variant="outline" onClick={handleLogout}>{t("logout")}</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="p-8 col-span-1 flex flex-col items-center text-center space-y-4">
          <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-primary/20 bg-muted">
            <img src={user.avatarUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`} alt={user.name} className="w-full h-full object-cover" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">{user.name}</h2>
            <p className="text-primary font-medium">{t(`role_${user.role}` as any)}</p>
          </div>
        </Card>

        <Card className="p-8 col-span-1 md:col-span-2 space-y-6">
          <h3 className="text-xl font-bold border-b border-border pb-4 mb-6">Personal Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-semibold text-muted-foreground mb-1 block">Full Name</label>
              <div className="font-medium flex items-center gap-2 bg-muted p-3 rounded-xl"><UserIcon className="w-4 h-4"/> {user.name}</div>
            </div>
            <div>
              <label className="text-sm font-semibold text-muted-foreground mb-1 block">Email</label>
              <div className="font-medium flex items-center gap-2 bg-muted p-3 rounded-xl"><Mail className="w-4 h-4"/> {user.email}</div>
            </div>
            <div>
              <label className="text-sm font-semibold text-muted-foreground mb-1 block">City</label>
              <div className="font-medium flex items-center gap-2 bg-muted p-3 rounded-xl"><MapPin className="w-4 h-4"/> {user.city || "Not set"}</div>
            </div>
            <div>
              <label className="text-sm font-semibold text-muted-foreground mb-1 block">Phone</label>
              <div className="font-medium flex items-center gap-2 bg-muted p-3 rounded-xl"><Phone className="w-4 h-4"/> {user.phone || "Not set"}</div>
            </div>
          </div>
          <div className="pt-6">
            <Button variant="primary">Edit Profile</Button>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link href="/bookings">
          <Card className="p-6 flex items-center gap-4 hover:border-primary cursor-pointer transition-colors group">
            <div className="p-4 bg-primary/10 text-primary rounded-xl group-hover:scale-110 transition-transform">
              <History className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-lg">{t("bookings")}</h4>
              <p className="text-muted-foreground text-sm">View your past and upcoming bookings</p>
            </div>
          </Card>
        </Link>
        {user.role === "admin" && (
          <Link href="/admin">
            <Card className="p-6 flex items-center gap-4 hover:border-primary cursor-pointer transition-colors group">
              <div className="p-4 bg-secondary/10 text-secondary rounded-xl group-hover:scale-110 transition-transform">
                <Settings className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-lg">{t("admin")}</h4>
                <p className="text-muted-foreground text-sm">Manage users and approvals</p>
              </div>
            </Card>
          </Link>
        )}
      </div>
    </div>
  );
}
