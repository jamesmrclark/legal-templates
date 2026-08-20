import { z } from "zod";

export const leadSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(320),
  name: z.string().trim().max(200).optional(),
  company: z.string().trim().max(200).optional(),
  templateSlug: z.string().trim().min(1).max(100),
  // Honeypot: a field name chosen to avoid matching browser/password-manager
  // autofill heuristics (unlike e.g. "website" or "url"). Real visitors
  // never fill this in; bots that fill every input often do. Checked
  // separately from the rest of the schema so a false positive can be
  // dropped silently instead of surfacing a confusing validation error.
  hp_notes: z.string().optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;
