import mongoose from "mongoose";
import { Capture } from "../models/Capture.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createCaptureSchema, updateCaptureSchema } from "../validators/captureSchemas.js";

function invalidId(id) {
  return !mongoose.isValidObjectId(id);
}

// GET /api/v1/captures?type=Task&completed=false&page=1&limit=20
export const getCaptures = asyncHandler(async (req, res) => {
  const { type, completed, page = "1", limit = "20" } = req.query;

  const pageNumber = Math.max(Number.parseInt(page, 10) || 1, 1);
  const pageSize = Math.min(Math.max(Number.parseInt(limit, 10) || 20, 1), 100);

  const filter = { userId: req.user._id };

  if (type) {
    if (!["Task", "Activity", "Note"].includes(type)) {
      return res.status(400).json({ success: false, message: "Invalid capture type." });
    }
    filter.type = type;
  }

  if (completed !== undefined) {
    if (!["true", "false"].includes(completed)) {
      return res.status(400).json({ success: false, message: "completed must be true or false." });
    }
    filter.completed = completed === "true";
  }

  const [items, total] = await Promise.all([
    Capture.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize)
      .lean(),
    Capture.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: {
      items,
      pagination: {
        page: pageNumber,
        limit: pageSize,
        total,
        pages: Math.ceil(total / pageSize),
      },
    },
  });
});

// POST /api/v1/captures
export const createCapture = asyncHandler(async (req, res) => {
  const parsed = createCaptureSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid capture data.",
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  const capture = await Capture.create({
    ...parsed.data,
    userId: req.user._id,
  });

  res.status(201).json({ success: true, data: { item: capture } });
});

// GET /api/v1/captures/:id
export const getCaptureById = asyncHandler(async (req, res) => {
  if (invalidId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid capture ID." });
  }

  const capture = await Capture.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!capture) {
    return res.status(404).json({ success: false, message: "Capture not found." });
  }

  res.json({ success: true, data: { item: capture } });
});

// PATCH /api/v1/captures/:id
export const updateCapture = asyncHandler(async (req, res) => {
  if (invalidId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid capture ID." });
  }

  const parsed = updateCaptureSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid update data.",
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  const updates = { ...parsed.data };

  if (updates.completed === true) {
    updates.completedAt = new Date();
  } else if (updates.completed === false) {
    updates.completedAt = null;
  }

  const capture = await Capture.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!capture) {
    return res.status(404).json({ success: false, message: "Capture not found." });
  }

  res.json({ success: true, data: { item: capture } });
});

// DELETE /api/v1/captures/:id
export const deleteCapture = asyncHandler(async (req, res) => {
  if (invalidId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid capture ID." });
  }

  const capture = await Capture.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!capture) {
    return res.status(404).json({ success: false, message: "Capture not found." });
  }

  res.json({ success: true, message: "Capture deleted." });
});
