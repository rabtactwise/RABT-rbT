import { Router } from "express";
import { db, messagesTable, conversationsTable, usersTable } from "@workspace/db";
import { eq, or, and } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router = Router();

router.get("/conversations", requireAuth, async (req, res) => {
  const userId = (req as any).userId;
  const conversations = await db.select().from(conversationsTable)
    .where(or(eq(conversationsTable.participant1Id, userId), eq(conversationsTable.participant2Id, userId)));
  
  const enriched = await Promise.all(conversations.map(async (conv) => {
    const otherUserId = conv.participant1Id === userId ? conv.participant2Id : conv.participant1Id;
    const [p1] = await db.select({
      id: usersTable.id, name: usersTable.name, email: usersTable.email,
      role: usersTable.role, phone: usersTable.phone, city: usersTable.city,
      avatarUrl: usersTable.avatarUrl, language: usersTable.language,
      isVerified: usersTable.isVerified, createdAt: usersTable.createdAt,
    }).from(usersTable).where(eq(usersTable.id, conv.participant1Id)).limit(1);
    const [p2] = await db.select({
      id: usersTable.id, name: usersTable.name, email: usersTable.email,
      role: usersTable.role, phone: usersTable.phone, city: usersTable.city,
      avatarUrl: usersTable.avatarUrl, language: usersTable.language,
      isVerified: usersTable.isVerified, createdAt: usersTable.createdAt,
    }).from(usersTable).where(eq(usersTable.id, conv.participant2Id)).limit(1);
    const messages = await db.select().from(messagesTable).where(eq(messagesTable.conversationId, conv.id));
    const lastMessage = messages[messages.length - 1];
    const unreadCount = messages.filter(m => !m.isRead && m.senderId !== userId).length;
    return { ...conv, participants: [p1, p2].filter(Boolean), lastMessage, unreadCount };
  }));
  res.json(enriched);
});

router.get("/", requireAuth, async (req, res) => {
  const conversationId = parseInt(req.query.conversationId as string);
  const messages = await db.select().from(messagesTable).where(eq(messagesTable.conversationId, conversationId));
  const enriched = await Promise.all(messages.map(async (m) => {
    const [sender] = await db.select({
      id: usersTable.id, name: usersTable.name, email: usersTable.email,
      role: usersTable.role, phone: usersTable.phone, city: usersTable.city,
      avatarUrl: usersTable.avatarUrl, language: usersTable.language,
      isVerified: usersTable.isVerified, createdAt: usersTable.createdAt,
    }).from(usersTable).where(eq(usersTable.id, m.senderId)).limit(1);
    return { ...m, sender };
  }));
  res.json(enriched);
});

router.post("/", requireAuth, async (req, res) => {
  const senderId = (req as any).userId;
  const { conversationId, recipientId, content } = req.body;
  let convId = conversationId;
  if (!convId && recipientId) {
    const existing = await db.select().from(conversationsTable)
      .where(or(
        and(eq(conversationsTable.participant1Id, senderId), eq(conversationsTable.participant2Id, recipientId)),
        and(eq(conversationsTable.participant1Id, recipientId), eq(conversationsTable.participant2Id, senderId))
      )).limit(1);
    if (existing.length > 0) {
      convId = existing[0].id;
    } else {
      const [newConv] = await db.insert(conversationsTable).values({ participant1Id: senderId, participant2Id: recipientId }).returning();
      convId = newConv.id;
    }
  }
  const [message] = await db.insert(messagesTable).values({ conversationId: convId, senderId, content, isRead: false }).returning();
  const [sender] = await db.select({
    id: usersTable.id, name: usersTable.name, email: usersTable.email,
    role: usersTable.role, phone: usersTable.phone, city: usersTable.city,
    avatarUrl: usersTable.avatarUrl, language: usersTable.language,
    isVerified: usersTable.isVerified, createdAt: usersTable.createdAt,
  }).from(usersTable).where(eq(usersTable.id, senderId)).limit(1);
  res.status(201).json({ ...message, sender });
});

export default router;
