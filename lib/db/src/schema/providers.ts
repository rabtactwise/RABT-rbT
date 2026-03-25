import { pgTable, text, serial, integer, real, timestamp, pgEnum, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const approvalStatusEnum = pgEnum("approval_status", ["pending", "approved", "rejected", "verified"]);

export const providersTable = pgTable("providers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  category: text("category").notNull(),
  skills: text("skills").array().notNull().default([]),
  experienceYears: integer("experience_years").notNull().default(0),
  bio: text("bio"),
  bioAr: text("bio_ar"),
  city: text("city"),
  pricePerHour: real("price_per_hour"),
  rating: real("rating").notNull().default(0),
  reviewCount: integer("review_count").notNull().default(0),
  portfolioImages: text("portfolio_images").array().notNull().default([]),
  certificationUrl: text("certification_url"),
  approvalStatus: approvalStatusEnum("approval_status").notNull().default("pending"),
  isAvailable: boolean("is_available").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertProviderSchema = createInsertSchema(providersTable).omit({ id: true, createdAt: true });
export type InsertProvider = z.infer<typeof insertProviderSchema>;
export type Provider = typeof providersTable.$inferSelect;
