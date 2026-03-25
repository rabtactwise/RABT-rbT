import { Link, useLocation } from "wouter";
import { Home, Grid, ClipboardList, MessageCircle, User as UserIcon, Globe, LogOut } from "lucide-react";
import { useAppStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { lang, setLang, user, logout } = useAppStore();
  const t = useTranslation(lang);

  const toggleLang = () => setLang(lang === "ar" ? "en" : "ar");

  const navItems = [
    { href: "/", icon: Home, label: t("home") },
    { href: "/categories", icon: Grid, label: t("categories") },
    { href: "/requests", icon: ClipboardList, label: t("requests") },
    { href: "/messages", icon: MessageCircle, label: t("messages") },
    { href: "/profile", icon: UserIcon, label: t("profile") },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col pb-20 md:pb-0">
      {/* Top Header */}
      <header className="sticky top-0 z-40 glass border-b border-border">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-primary flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
              <img src={`${import.meta.env.BASE_URL}logo.jpg`} alt="ACTWISE Connect" className="w-full h-full object-cover" />
            </div>
            <span className="font-bold text-xl tracking-tight hidden sm:block">ACTWISE <span className="text-primary">Connect</span></span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={toggleLang}
              className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-muted transition-colors text-sm font-medium"
            >
              <Globe className="w-4 h-4 text-primary" />
              {lang === "ar" ? "English" : "العربية"}
            </button>
            
            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden md:flex flex-col items-end">
                  <span className="text-sm font-bold">{user.name}</span>
                  <span className="text-xs text-muted-foreground">{t(`role_${user.role}` as any)}</span>
                </div>
                <Link href="/profile" className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary/20 hover:border-primary transition-colors cursor-pointer">
                  <img src={user.avatarUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`} alt={user.name} className="w-full h-full object-cover" />
                </Link>
                <button onClick={logout} className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-colors hidden md:block">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <Link href="/login" className="px-5 py-2 bg-secondary text-secondary-foreground rounded-xl font-medium hover:bg-secondary/90 transition-colors text-sm">
                {t("login")}
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass border-t border-border z-50 pb-safe">
        <div className="flex items-center justify-around px-2 py-2">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} className={cn(
                "flex flex-col items-center gap-1 p-2 rounded-xl min-w-[64px] transition-all",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}>
                <item.icon className={cn("w-6 h-6", isActive && "fill-primary/20")} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
