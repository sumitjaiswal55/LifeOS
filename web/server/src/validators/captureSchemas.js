import { z } from "zod";

const nullableDate = z.union([
  z.string().datetime({ offset: true }).transform((value) => new Date(value)),
  z.null(),
]);

export const createCaptureSchema = z.object({
  type: z.enum(["Task", "Activity", "Note"]),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(5000).optional().default(""),
  priority: z.enum(["Low", "Medium", "High"]).optional().default("Medium"),
  dueDate: nullableDate.optional().default(null),
});

export const updateCaptureSchema = z.object({
  type: z.enum(["Task", "Activity", "Note"]).optional(),
  title: z.string().trim().min(1).max(160).optional(),
  description: z.string().trim().max(5000).optional(),
  completed: z.boolean().optional(),
  priority: z.enum(["Low", "Medium", "High"]).optional(),
  dueDate: nullableDate.optional(),
}).refine((value) => Object.keys(value).length > 0, {
  message: "At least one field is required.",
});
