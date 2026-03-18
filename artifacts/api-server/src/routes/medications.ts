import { Router, type IRouter } from "express";
import { db, medicationsTable, remindersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateMedicationBody } from "@workspace/api-zod";
import { parseFrequency } from "../lib/frequency";

const router: IRouter = Router();

router.get("/medications", async (_req, res) => {
  const meds = await db
    .select()
    .from(medicationsTable)
    .orderBy(desc(medicationsTable.createdAt));
  res.json(meds);
});

router.post("/medications", async (req, res) => {
  const body = CreateMedicationBody.parse(req.body);

  const startDate = new Date(body.startDate);
  const nextDoseAt = parseFrequency(body.frequency, startDate);
  const refillReminderAt =
    body.totalDoses && body.totalDoses > 0
      ? computeRefillDate(startDate, body.frequency, body.totalDoses)
      : null;

  const [med] = await db
    .insert(medicationsTable)
    .values({
      petName: body.petName,
      medicineName: body.medicineName,
      dosage: body.dosage,
      frequency: body.frequency,
      totalDoses: body.totalDoses ?? null,
      startDate,
      notes: body.notes ?? null,
      nextDoseAt,
      refillReminderAt,
    })
    .returning();

  if (nextDoseAt) {
    await db.insert(remindersTable).values({
      medicationId: med.id,
      type: "dose",
      scheduledAt: nextDoseAt,
      status: "pending",
    });
  }

  if (refillReminderAt) {
    await db.insert(remindersTable).values({
      medicationId: med.id,
      type: "refill",
      scheduledAt: refillReminderAt,
      status: "pending",
    });
  }

  res.status(201).json(med);
});

router.get("/medications/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [med] = await db
    .select()
    .from(medicationsTable)
    .where(eq(medicationsTable.id, id));
  if (!med) return res.status(404).json({ error: "Not found" });
  res.json(med);
});

router.put("/medications/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const body = CreateMedicationBody.parse(req.body);

  const startDate = new Date(body.startDate);
  const nextDoseAt = parseFrequency(body.frequency, startDate);
  const refillReminderAt =
    body.totalDoses && body.totalDoses > 0
      ? computeRefillDate(startDate, body.frequency, body.totalDoses)
      : null;

  const [updated] = await db
    .update(medicationsTable)
    .set({
      petName: body.petName,
      medicineName: body.medicineName,
      dosage: body.dosage,
      frequency: body.frequency,
      totalDoses: body.totalDoses ?? null,
      startDate,
      notes: body.notes ?? null,
      nextDoseAt,
      refillReminderAt,
    })
    .where(eq(medicationsTable.id, id))
    .returning();

  if (!updated) return res.status(404).json({ error: "Not found" });
  res.json(updated);
});

router.delete("/medications/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(medicationsTable).where(eq(medicationsTable.id, id));
  res.status(204).end();
});

function computeRefillDate(
  startDate: Date,
  frequency: string,
  totalDoses: number
): Date {
  const intervalMs = getIntervalMs(frequency);
  const refillWarningDoses = Math.max(Math.floor(totalDoses * 0.2), 1);
  const refillAt = new Date(
    startDate.getTime() + intervalMs * (totalDoses - refillWarningDoses)
  );
  return refillAt;
}

function getIntervalMs(frequency: string): number {
  const lower = frequency.toLowerCase();
  if (lower.includes("hour")) {
    const match = lower.match(/(\d+)\s*hour/);
    const hours = match ? parseInt(match[1]) : 1;
    return hours * 60 * 60 * 1000;
  }
  if (lower.includes("twice") || lower.includes("2x") || lower.includes("bid")) {
    return 12 * 60 * 60 * 1000;
  }
  if (lower.includes("three") || lower.includes("3x") || lower.includes("tid")) {
    return 8 * 60 * 60 * 1000;
  }
  if (lower.includes("week")) {
    return 7 * 24 * 60 * 60 * 1000;
  }
  if (lower.includes("month")) {
    return 30 * 24 * 60 * 60 * 1000;
  }
  return 24 * 60 * 60 * 1000;
}

export default router;
