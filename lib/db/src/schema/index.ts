import {
  pgTable, serial, text, timestamp, date, integer, uniqueIndex,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("employee"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true });
// @ts-expect-error drizzle-zod type inference
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;

export const attendanceTable = pgTable("attendance", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  timeIn: timestamp("time_in"),
  timeOut: timestamp("time_out"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t: Record<string, any>) => ({
  userDateIdx: uniqueIndex("attendance_user_date_idx").on(t.userId, t.date),
}));
export type Attendance = typeof attendanceTable.$inferSelect;

export const settingsTable = pgTable("settings", {
  id: serial("id").primaryKey(),
  cutoffStart: text("cutoff_start").notNull().default("09:00"),
  cutoffEnd: text("cutoff_end").notNull().default("17:00"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
export type Settings = typeof settingsTable.$inferSelect;