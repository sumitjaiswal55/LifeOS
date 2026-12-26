import mongoose from "mongoose";
import { Goal } from "../models/Goal.js";
import { Project } from "../models/Project.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createGoalSchema,
  updateGoalSchema,
  createProjectSchema,
  updateProjectSchema,
} from "../validators/goalProjectSchemas.js";

const invalidId = (id) => !mongoose.isValidObjectId(id);

function pagination(req) {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 100);
  return { page, limit };
}

async function listResource(Model, req, res) {
  const { page, limit } = pagination(req);
  const filter = { userId: req.user._id };
  const [items, total] = await Promise.all([
    Model.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Model.countDocuments(filter),
  ]);
  res.json({
    success: true,
    data: {
      items,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    },
  });
}

export const getGoals = asyncHandler(async (req, res) => listResource(Goal, req, res));

export const createGoal = asyncHandler(async (req, res) => {
  const parsed = createGoalSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid goal data.",
      errors: parsed.error.flatten().fieldErrors,
    });
  }
  const goal = await Goal.create({ ...parsed.data, userId: req.user._id });
  res.status(201).json({ success: true, data: { item: goal } });
});

export const getGoalById = asyncHandler(async (req, res) => {
  if (invalidId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid goal ID." });
  const goal = await Goal.findOne({ _id: req.params.id, userId: req.user._id }).lean();
  if (!goal) return res.status(404).json({ success: false, message: "Goal not found." });
  res.json({ success: true, data: { item: goal } });
});

export const updateGoal = asyncHandler(async (req, res) => {
  if (invalidId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid goal ID." });
  const parsed = updateGoalSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid goal update.",
      errors: parsed.error.flatten().fieldErrors,
    });
  }
  const goal = await Goal.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { $set: parsed.data },
    { new: true, runValidators: true }
  );
  if (!goal) return res.status(404).json({ success: false, message: "Goal not found." });
  res.json({ success: true, data: { item: goal } });
});

export const deleteGoal = asyncHandler(async (req, res) => {
  if (invalidId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid goal ID." });
  const goal = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!goal) return res.status(404).json({ success: false, message: "Goal not found." });
  res.json({ success: true, message: "Goal deleted." });
});

export const getProjects = asyncHandler(async (req, res) => listResource(Project, req, res));

export const createProject = asyncHandler(async (req, res) => {
  const parsed = createProjectSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid project data.",
      errors: parsed.error.flatten().fieldErrors,
    });
  }
  const project = await Project.create({ ...parsed.data, userId: req.user._id });
  res.status(201).json({ success: true, data: { item: project } });
});

export const getProjectById = asyncHandler(async (req, res) => {
  if (invalidId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid project ID." });
  const project = await Project.findOne({ _id: req.params.id, userId: req.user._id }).lean();
  if (!project) return res.status(404).json({ success: false, message: "Project not found." });
  res.json({ success: true, data: { item: project } });
});

export const updateProject = asyncHandler(async (req, res) => {
  if (invalidId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid project ID." });
  const parsed = updateProjectSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid project update.",
      errors: parsed.error.flatten().fieldErrors,
    });
  }
  const project = await Project.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { $set: parsed.data },
    { new: true, runValidators: true }
  );
  if (!project) return res.status(404).json({ success: false, message: "Project not found." });
  res.json({ success: true, data: { item: project } });
});

export const deleteProject = asyncHandler(async (req, res) => {
  if (invalidId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid project ID." });
  const project = await Project.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!project) return res.status(404).json({ success: false, message: "Project not found." });
  res.json({ success: true, message: "Project deleted." });
});
