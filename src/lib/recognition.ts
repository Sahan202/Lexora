import { z } from "zod";

export const recognitionSchema = z.object({
  objects: z.array(z.object({
    english: z.string().min(1).max(120),
    sinhala: z.string().min(1).max(180),
    tamil: z.string().min(1).max(180),
    category: z.string().max(80),
    certainty: z.enum(["high", "medium", "low"]),
    description: z.string().max(500),
    details: z.object({ english: z.string().max(1200), sinhala: z.string().max(1800), tamil: z.string().max(1800) }).optional(),
  })).max(8),
  note: z.string().max(600),
});
export type Recognition = z.infer<typeof recognitionSchema>;
export type Scan = Recognition & { id: string; time: string; image: string; sourceImage?: string };
