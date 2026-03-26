import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { MessageCircle, Send, Loader2, LogIn, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { ar, enUS } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store";
import { useTranslation } from "@/lib/i18n";
import { Card, Button, Input } from "@/components/ui/shared";
import { useGetConversations, useGetMessages, useSendMessage } from "@workspace/api-client-react";

export default function Messages() {
  const { lang, user } = useAppStore();
  const t = useTranslation(lang);

  const [selectedConvId, setSelectedConvId] = useState<number | null>(null);
  const [msgText, setMsgText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: conversations = [], isLoading: loadingConvs, refetch: refetchConvs } = useGetConversations({ enabled: !!user });
  const { data: messages = [], refetch: refetchMessages } = useGetMessages(
    { conversationId: selectedConvId ?? 0 },
    { enabled: !!selectedConvId }
  );
  const sendMutation = useSendMessage();

  const selectedConv = conversations.find((c: any) => c.id === selectedConvId);
  const otherParticipant = selectedConv
    ? (selectedConv.participants || []).find((p: any) => p.id !== user?.id)
    : null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-refresh messages every 5 seconds when a conversation is open
  useEffect(() => {
    if (!selectedConvId) return;
    const interval = setInterval(() => { refetchMessages(); refetchConvs(); }, 5000);
    return () => clearInterval(interval);
  }, [selectedConvId]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim() || !selectedConvId) return;
    sendMutation.mutate(
      { data: { conversationId: selectedConvId, content: msgText } },
      {
        onSuccess: () => {
          setMsgText("");
          refetchMessages();
          refetchConvs();
        },
      }
    );
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-6 text-center">
        <MessageCircle className="w-20 h-20 text-muted-foreground/20" />
        <h2 className="text-2xl font-bold">{lang === "ar" ? "الرسائل" : "Messages"}</h2>
        <p className="text-muted-foreground max-w-sm">
          {lang === "ar" ? "سجل دخولك لعرض محادثاتك مع مزودي الخدمات" : "Login to view your conversations with service providers"}
        </p>
        <Link href="/login">
          <Button className="gap-2">
            <LogIn className="w-4 h-4" />
            {t("login")}
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col md:flex-row gap-4">
      {/* Conversations List */}
      <Card className={`${selectedConvId ? "hidden md:flex" : "flex"} w-full md:w-80 lg:w-96 flex-col h-full border-border/50`}>
        <div className="p-4 border-b border-border bg-muted/30 shrink-0">
          <h2 className="text-xl font-bold">{t("messages")}</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {conversations.length} {lang === "ar" ? "محادثة" : "conversations"}
          </p>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loadingConvs ? (
            <div className="flex items-center justify-center py-16 text-muted-foreground gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
          ) : conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground text-center px-6 gap-3">
              <MessageCircle className="w-14 h-14 opacity-15" />
              <p className="font-medium">{lang === "ar" ? "لا توجد محادثات بعد" : "No conversations yet"}</p>
              <p className="text-xs">{lang === "ar" ? "ابدأ محادثة من صفحة مزود الخدمة" : "Start a conversation from a provider's page"}</p>
              <Link href="/providers">
                <Button size="sm" variant="outline" className="gap-1.5 mt-1">
                  {lang === "ar" ? "تصفح المزودين" : "Browse Providers"}
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </Button>
              </Link>
            </div>
          ) : (
            <AnimatePresence>
              {conversations.map((conv: any) => {
                const other = (conv.participants || []).find((p: any) => p.id !== user.id);
                const isSelected = conv.id === selectedConvId;
                return (
                  <motion.button
                    key={conv.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onClick={() => setSelectedConvId(conv.id)}
                    className={`w-full text-start p-4 border-b border-border/50 hover:bg-muted/50 transition-colors flex items-start gap-3 ${isSelected ? "bg-primary/5 border-s-2 border-s-primary" : ""}`}
                  >
                    <div className="w-11 h-11 rounded-full overflow-hidden bg-muted border-2 border-border shrink-0">
                      <img
                        src={other?.avatarUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`}
                        alt={other?.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span className="font-semibold text-sm truncate">{other?.name || lang === "ar" ? "مجهول" : "Unknown"}</span>
                        {conv.unreadCount > 0 && (
                          <span className="bg-primary text-white text-xs font-bold px-1.5 py-0.5 rounded-full shrink-0">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {conv.lastMessage?.content || (lang === "ar" ? "ابدأ المحادثة..." : "Start chatting...")}
                      </p>
                      {conv.lastMessage?.createdAt && (
                        <p className="text-xs text-muted-foreground/60 mt-0.5">
                          {format(new Date(conv.lastMessage.createdAt), "p", { locale: lang === "ar" ? ar : enUS })}
                        </p>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          )}
        </div>
      </Card>

      {/* Chat Area */}
      <Card className={`${selectedConvId ? "flex" : "hidden md:flex"} flex-1 flex-col h-full border-border/50`}>
        {!selectedConvId ? (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground gap-3">
            <MessageCircle className="w-20 h-20 opacity-10" />
            <p className="text-lg font-medium">{lang === "ar" ? "اختر محادثة للبدء" : "Select a conversation to start"}</p>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-border bg-muted/30 shrink-0 flex items-center gap-3">
              <button
                onClick={() => setSelectedConvId(null)}
                className="md:hidden p-2 hover:bg-muted rounded-xl text-muted-foreground"
              >
                <ArrowRight className="w-5 h-5 rtl:rotate-0 rotate-180" />
              </button>
              <div className="w-10 h-10 rounded-full overflow-hidden bg-muted border-2 border-border shrink-0">
                <img
                  src={otherParticipant?.avatarUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`}
                  alt={otherParticipant?.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h3 className="font-bold">{otherParticipant?.name}</h3>
                <p className="text-xs text-muted-foreground capitalize">{otherParticipant?.role}</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  <p className="text-sm">{lang === "ar" ? "ابدأ المحادثة بإرسال رسالة" : "Send a message to start the conversation"}</p>
                </div>
              ) : (
                messages.map((msg: any) => {
                  const isMe = msg.senderId === user.id;
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${isMe ? "justify-end" : "justify-start"} items-end gap-2`}
                    >
                      {!isMe && (
                        <div className="w-7 h-7 rounded-full overflow-hidden bg-muted border border-border shrink-0">
                          <img
                            src={msg.sender?.avatarUrl || `${import.meta.env.BASE_URL}images/avatar-placeholder.png`}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className={`max-w-[70%] space-y-1`}>
                        <div
                          className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                            isMe
                              ? "bg-primary text-white rounded-ee-sm"
                              : "bg-muted text-foreground rounded-es-sm"
                          }`}
                        >
                          {msg.content}
                        </div>
                        <p className={`text-xs text-muted-foreground ${isMe ? "text-end" : "text-start"}`}>
                          {format(new Date(msg.createdAt), "p", { locale: lang === "ar" ? ar : enUS })}
                        </p>
                      </div>
                    </motion.div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <form onSubmit={handleSend} className="p-4 border-t border-border bg-muted/20 shrink-0">
              <div className="flex items-center gap-2">
                <input
                  value={msgText}
                  onChange={e => setMsgText(e.target.value)}
                  placeholder={t("message_placeholder")}
                  className="flex-1 bg-background border-2 border-border text-foreground rounded-xl px-4 py-3 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-sm"
                  disabled={sendMutation.isPending}
                />
                <Button
                  type="submit"
                  disabled={sendMutation.isPending || !msgText.trim()}
                  className="shrink-0 h-[50px] w-[50px] p-0 rounded-xl"
                >
                  {sendMutation.isPending
                    ? <Loader2 className="w-5 h-5 animate-spin" />
                    : <Send className="w-5 h-5 rtl:rotate-180" />
                  }
                </Button>
              </div>
            </form>
          </>
        )}
      </Card>
    </div>
  );
}
