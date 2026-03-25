import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAppStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import { Input, Button, Card } from "@/components/ui/shared";
import { useLoginUser } from "@workspace/api-client-react";
import { Mail, Lock } from "lucide-react";

export default function Login() {
  const [, setLocation] = useLocation();
  const { lang, setAuth } = useAppStore();
  const t = useTranslation(lang);
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const loginMutation = useLoginUser();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    loginMutation.mutate(
      { data: { email, password } },
      {
        onSuccess: (data) => {
          setAuth(data.token, data.user);
          setLocation("/");
        },
        onError: (err: any) => {
          setError(err.message || "Invalid credentials");
        }
      }
    );
  };

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-primary rounded-2xl mx-auto flex items-center justify-center mb-6 shadow-xl shadow-primary/20">
            <img src={`${import.meta.env.BASE_URL}logo.jpg`} alt="Logo" className="w-full h-full object-cover rounded-2xl" />
          </div>
          <h1 className="text-3xl font-bold mb-2">{t("welcome_back")}</h1>
          <p className="text-muted-foreground">{t("sign_in_to_continue")}</p>
        </div>

        <Card className="p-8 shadow-2xl shadow-black/5">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && <div className="p-3 bg-red-100 text-red-700 rounded-xl text-sm font-medium">{error}</div>}
            
            <div className="space-y-1">
              <label className="text-sm font-semibold">{t("email")}</label>
              <Input 
                type="email" 
                required 
                icon={<Mail className="w-5 h-5"/>} 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-sm font-semibold">{t("password")}</label>
              <Input 
                type="password" 
                required 
                icon={<Lock className="w-5 h-5"/>} 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
              />
            </div>

            <Button type="submit" className="w-full h-12 text-lg mt-2" disabled={loginMutation.isPending}>
              {loginMutation.isPending ? "..." : t("login")}
            </Button>
          </form>

          <div className="mt-8 text-center text-sm text-muted-foreground">
            {lang === "ar" ? "ليس لديك حساب؟" : "Don't have an account?"}{" "}
            <Link href="/register" className="text-primary font-bold hover:underline">
              {t("register")}
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
