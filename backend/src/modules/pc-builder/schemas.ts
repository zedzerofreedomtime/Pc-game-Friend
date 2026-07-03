import { z } from "zod";

export const pcBuilderSchema = z.object({
  budget: z.coerce.number().int().min(12000),
  usage_type: z.enum(["gaming", "coding", "ai_work", "office", "editing", "mixed"]),
  note: z.string().trim().optional().default(""),
});

export type PcBuilderInput = z.infer<typeof pcBuilderSchema>;
