import { pgTable, text, serial, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const suggestionStatusEnum = pgEnum("suggestion_status", ["pending", "approved", "rejected"]);

export const categorySuggestionsTable = pgTable("category_suggestions", {
  id: serial("id").primaryKey(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en"),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  status: suggestionStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type CategorySuggestion = typeof categorySuggestionsTable.$inferSelect;
