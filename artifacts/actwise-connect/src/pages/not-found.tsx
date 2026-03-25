import { Link } from "wouter";
import { Button } from "@/components/ui/shared";
import { useAppStore } from "@/store";
import { useTranslation } from "@/lib/i18n";

export default function NotFound() {
  const { lang } = useAppStore();
  const t = useTranslation(lang);
  
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-4">
      <h1 className="text-8xl font-black text-primary mb-4">404</h1>
      <h2 className="text-3xl font-bold mb-6">{t("not_found")}</h2>
      <Link href="/">
        <Button size="lg">{t("go_home")}</Button>
      </Link>
    </div>
  );
}
