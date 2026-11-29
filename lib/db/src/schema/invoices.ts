import { boolean, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const invoicesTable = pgTable("vehicle_invoices", {
  id: serial("id").primaryKey(),
  ownerName: text("owner_name").notNull(),
  ownerAddress: text("owner_address").notNull(),
  pan: text("pan").notNull(),
  mobile: text("mobile").notNull(),
  reference: text("reference").notNull(),
  date: text("invoice_date").notNull(),
  recipient: text("recipient").notNull(),
  vehicleNo: text("vehicle_no").notNull(),
  vehicleOwner: text("vehicle_owner").notNull(),
  month: text("billing_month").notNull(),
  hiringCharge: text("hiring_charge").notNull(),
  daysInMonth: text("days_in_month").notNull(),
  overTimeHours: text("overtime_hours").notNull(),
  overTimeRate: text("overtime_rate").notNull(),
  totalKm: text("total_km").notNull(),
  fuelConsumption: text("fuel_consumption").notNull(),
  fuelRate: text("fuel_rate").notNull(),
  engineOilConsumed: text("engine_oil_consumed").notNull(),
  engineOilRate: text("engine_oil_rate").notNull(),
  bs6DefRate: text("bs6_def_rate").notNull().default(""),
  accountHolderName: text("account_holder_name").notNull().default(""),
  accountNumber: text("account_number").notNull().default(""),
  ifsc: text("ifsc").notNull().default(""),
  bankName: text("bank_name").notNull().default(""),
  includeSignature: boolean("include_signature").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertInvoiceSchema = createInsertSchema(invoicesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type Invoice = typeof invoicesTable.$inferSelect;