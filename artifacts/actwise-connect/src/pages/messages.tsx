import { useAppStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import { Card } from "@/components/ui/shared";
import { MessageCircle } from "lucide-react";

export default function Messages() {
  const { lang, user } = useAppStore();
  const t = useTranslation(lang);

  // In a real app, we'd fetch conversations here using useGetConversations
  
  if (!user) return <div className="p-10 text-center">Please login to view messages</div>;

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col md:flex-row gap-6">
      <Card className="w-full md:w-1/3 flex flex-col h-full border-border/50 overflow-hidden">
        <div className="p-4 border-b border-border bg-muted/30">
          <h2 className="text-xl font-bold">{t("messages")}</h2>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {/* Empty State */}
          <div className="text-center py-10 text-muted-foreground">
            <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>No conversations yet</p>
          </div>
        </div>
      </Card>
      
      <Card className="hidden md:flex flex-1 items-center justify-center text-muted-foreground bg-muted/10 border-border/50">
        <div className="text-center">
          <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-10" />
          <p className="text-lg font-medium">Select a conversation to start chatting</p>
        </div>
      </Card>
    </div>
  );
}
