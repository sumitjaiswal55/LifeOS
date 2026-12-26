import { z } from "zod";

const nullableDate = z.union([
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Deadline must use YYYY-MM-DD."),
  z.literal("").transform(() => null),
  z.null(),
]);

export const createGoalSchema = z.object({
  title: z.string().trim().min(1).max(160),
  category: z.enum(["Career", "Health", "Finance", "Learning", "Personal"]).default("Personal"),
  current: z.coerce.number().finite().min(0).default(0),
  target: z.coerce.number().finite().positive(),
  unit: z.string().trim().min(1).max(80).default("milestones"),
  deadline: nullableDate.optional().default(null),
});

export const updateGoalSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  category: z.enum(["Career", "Health", "Finance", "Learning", "Personal"]).optional(),
  current: z.coerce.number().finite().min(0).optional(),
  target: z.coerce.number().finite().positive().optional(),
  unit: z.string().trim().min(1).max(80).optional(),
  deadline: nullableDate.optional(),
}).refine((value) => Object.keys(value).length > 0, {
  message: "At least one field is required.",
});

export const createProjectSchema = z.object({
  name: z.string().trim().min(1).max(160),
  description: z.string().trim().max(5000).optional().default(""),
  status: z.enum(["Backlog", "In Progress", "Done"]).optional().default("Backlog"),
  priority: z.enum(["Low", "Medium", "High"]).optional().default("Medium"),
  deadline: nullableDate.optional().default(null),
  milestones: z.array(z.string().trim().min(1).max(160)).optional().default([]),
  completedMilestones: z.array(z.coerce.number().int().min(0)).optional().default([]),
});

export const updateProjectSchema = z.object({
  name: z.string().trim().min(1).max(160).optional(),
  description: z.string().trim().max(5000).optional(),
  status: z.enum(["Backlog", "In Progress", "Done"]).optional(),
  priority: z.enum(["Low", "Medium", "High"]).optional(),
  deadline: nullableDate.optional(),
  milestones: z.array(z.string().trim().min(1).max(160)).optional(),
  completedMilestones: z.array(z.coerce.number().int().min(0)).optional(),
}).refine((value) => Object.keys(value).length > 0, {
  message: "At least one field is required.",
});
