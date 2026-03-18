import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { ParseMedicationImageBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/ai/parse-medication", async (req, res) => {
  const body = ParseMedicationImageBody.parse(req.body);

  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [
      {
        role: "system",
        content: `You are a veterinary medication label parser. Extract information from pet medication labels in images. 
Return a JSON object with these fields:
- petName: string or null (pet's name if visible on label)
- medicineName: string or null (medication/drug name)
- dosage: string or null (e.g., "5mg", "0.5ml", "1 tablet")
- frequency: string or null (e.g., "Once daily", "Twice daily", "Every 8 hours", "Once weekly")
- totalDoses: number or null (total number of doses/pills/tablets if visible)
- notes: string or null (any special instructions, warnings, or notes)
- confidence: "high" | "medium" | "low" (your confidence level in the extraction)

Only extract information that is clearly visible on the label. Use null for fields you cannot determine. Always return valid JSON.`,
      },
      {
        role: "user",
        content: [
          {
            type: "image_url",
            image_url: {
              url: `data:${body.mimeType};base64,${body.imageBase64}`,
            },
          },
          {
            type: "text",
            text: "Extract the medication details from this pet medication label. Return only valid JSON.",
          },
        ],
      },
    ],
  });

  const content = response.choices[0]?.message?.content ?? "{}";

  let parsed;
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
  } catch {
    parsed = { confidence: "low" };
  }

  const result = {
    petName: parsed.petName ?? null,
    medicineName: parsed.medicineName ?? null,
    dosage: parsed.dosage ?? null,
    frequency: parsed.frequency ?? null,
    totalDoses: typeof parsed.totalDoses === "number" ? parsed.totalDoses : null,
    notes: parsed.notes ?? null,
    confidence: (["high", "medium", "low"].includes(parsed.confidence)
      ? parsed.confidence
      : "low") as "high" | "medium" | "low",
  };

  res.json(result);
});

export default router;
