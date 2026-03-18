import { Router, type IRouter } from "express";
import { db, remindersTable, medicationsTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { parseFrequency } from "../lib/frequency";

const router: IRouter = Router();

router.get("/reminders", async (_req, res) => {
  const reminders = await db
    .select({
      id: remindersTable.id,
      medicationId: remindersTable.medicationId,
      type: remindersTable.type,
      scheduledAt: remindersTable.scheduledAt,
      completedAt: remindersTable.completedAt,
      skippedAt: remindersTable.skippedAt,
      status: remindersTable.status,
      createdAt: remindersTable.createdAt,
      medication: medicationsTable,
    })
    .from(remindersTable)
    .leftJoin(
      medicationsTable,
      eq(remindersTable.medicationId, medicationsTable.id)
    )
    .orderBy(asc(remindersTable.scheduledAt));
  res.json(reminders);
});

router.get("/medications/:id/reminders", async (req, res) => {
  const medicationId = parseInt(req.params.id);
  const reminders = await db
    .select()
    .from(remindersTable)
    .where(eq(remindersTable.medicationId, medicationId))
    .orderBy(asc(remindersTable.scheduledAt));
  res.json(reminders);
});

router.post("/reminders/:id/complete", async (req, res) => {
  const id = parseInt(req.params.id);
  const now = new Date();

  const [reminder] = await db
    .update(remindersTable)
    .set({ status: "completed", completedAt: now })
    .where(eq(remindersTable.id, id))
    .returning();

  if (!reminder) return res.status(404).json({ error: "Not found" });

  if (reminder.type === "dose") {
    const [med] = await db
      .select()
      .from(medicationsTable)
      .where(eq(medicationsTable.id, reminder.medicationId));

    if (med) {
      const newDosesGiven = med.dosesGiven + 1;
      const nextDoseAt = parseFrequency(med.frequency, now);

      const stillHasDoses =
        !med.totalDoses || newDosesGiven < med.totalDoses;

      await db
        .update(medicationsTable)
        .set({
          dosesGiven: newDosesGiven,
          nextDoseAt: stillHasDoses ? nextDoseAt : null,
          isActive: stillHasDoses,
        })
        .where(eq(medicationsTable.id, med.id));

      if (stillHasDoses && nextDoseAt) {
        await db.insert(remindersTable).values({
          medicationId: med.id,
          type: "dose",
          scheduledAt: nextDoseAt,
          status: "pending",
        });
      }
    }
  }

  res.json(reminder);
});

router.post("/reminders/:id/skip", async (req, res) => {
  const id = parseInt(req.params.id);
  const now = new Date();

  const [reminder] = await db
    .update(remindersTable)
    .set({ status: "skipped", skippedAt: now })
    .where(eq(remindersTable.id, id))
    .returning();

  if (!reminder) return res.status(404).json({ error: "Not found" });

  if (reminder.type === "dose") {
    const [med] = await db
      .select()
      .from(medicationsTable)
      .where(eq(medicationsTable.id, reminder.medicationId));

    if (med) {
      const nextDoseAt = parseFrequency(med.frequency, now);
      await db
        .update(medicationsTable)
        .set({ nextDoseAt })
        .where(eq(medicationsTable.id, med.id));

      if (nextDoseAt) {
        await db.insert(remindersTable).values({
          medicationId: med.id,
          type: "dose",
          scheduledAt: nextDoseAt,
          status: "pending",
        });
      }
    }
  }

  res.json(reminder);
});

export default router;
