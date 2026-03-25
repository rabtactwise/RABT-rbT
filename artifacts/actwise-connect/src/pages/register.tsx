import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAppStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import { Input, Button, Card } from "@/components/ui/shared";
import { useRegisterUser } from "@workspace/api-client-react";
import { Mail, Lock, User, MapPin } from "lucide-react";

export default function Register() {
  const [, setLocation] = useLocation();
  const { lang, setAuth } = useAppStore();
  const t = useTranslation(lang);
  
  const [formData, setFormData] = useState({
    name: "", email: "", password: "", role: "client" as "client" | "provider", city: ""
  });
  const [error, setError] = useState("");

  const registerMutation = useRegisterUser();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    registerMutation.mutate(
      { data: formData },
      {
        onSuccess: (data) => {
          setAuth(data.token, data.user);
          setLocation(data.user.role === "provider" ? "/profile" : "/");
        },
        onError: (err: any) => {
          setError(err.message || "Registration failed");
        }
      }
    );
  };

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">{t("create_account")}</h1>
          <p className="text-muted-foreground">Join ACTWISE Connect today</p>
        </div>

        <Card className="p-8 shadow-2xl shadow-black/5">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="p-3 bg-red-100 text-red-700 rounded-xl text-sm font-medium">{error}</div>}
            
            <div className="space-y-1">
              <label className="text-sm font-semibold">{t("name")}</label>
              <Input required icon={<User className="w-5 h-5"/>} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold">{t("email")}</label>
              <Input type="email" required icon={<Mail className="w-5 h-5"/>} value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            </div>
            
            <div className="space-y-1">
              <label className="text-sm font-semibold">{t("password")}</label>
              <Input type="password" required icon={<Lock className="w-5 h-5"/>} value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold">{t("city")}</label>
              <Input required icon={<MapPin className="w-5 h-5"/>} value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
            </div>

            <div className="space-y-2 pt-2">
              <label className="text-sm font-semibold">{t("role")}</label>
              <div className="grid grid-cols-2 gap-4">
                <label className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${formData.role === "client" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}>
                  <input type="radio" name="role" className="hidden" checked={formData.role === "client"} onChange={() => setFormData({...formData, role: "client"})} />
                  <div className="font-bold text-sm text-center">{t("role_client")}</div>
                </label>
                <label className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${formData.role === "provider" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}>
                  <input type="radio" name="role" className="hidden" checked={formData.role === "provider"} onChange={() => setFormData({...formData, role: "provider"})} />
                  <div className="font-bold text-sm text-center">{t("role_provider")}</div>
                </label>
              </div>
            </div>

            <Button type="submit" className="w-full h-12 text-lg mt-4" disabled={registerMutation.isPending}>
              {registerMutation.isPending ? "..." : t("create_account")}
            </Button>
          </form>

          <div className="mt-8 text-center text-sm text-muted-foreground">
            {t("already_have_account")}{" "}
            <Link href="/login" className="text-primary font-bold hover:underline">
              {t("login")}
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
