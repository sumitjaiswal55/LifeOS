import mongoose from "mongoose";

const captureSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["Task", "Activity", "Note"],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },
    completed: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    dueDate: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Useful for a user's newest timeline entries and task filters.
captureSchema.index({ userId: 1, createdAt: -1 });
captureSchema.index({ userId: 1, type: 1, createdAt: -1 });
captureSchema.index({ userId: 1, type: 1, completed: 1, dueDate: 1 });

export const Capture = mongoose.model("Capture", captureSchema);
