import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const medicationsTable = pgTable("medications", {
  id: serial("id").primaryKey(),
  petName: text("pet_name").notNull(),
  medicineName: text("medicine_name").notNull(),
  dosage: text("dosage").notNull(),
  frequency: text("frequency").notNull(),
  totalDoses: integer("total_doses"),
  dosesGiven: integer("doses_given").notNull().default(0),
  startDate: timestamp("start_date").notNull(),
  notes: text("notes"),
  isActive: boolean("is_active").notNull().default(true),
  nextDoseAt: timestamp("next_dose_at"),
  refillReminderAt: timestamp("refill_reminder_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertMedicationSchema = createInsertSchema(medicationsTable).omit({
  id: true,
  dosesGiven: true,
  isActive: true,
  createdAt: true,
});

export type InsertMedication = z.infer<typeof insertMedicationSchema>;
export type Medication = typeof medicationsTable.$inferSelect;
