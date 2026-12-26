import mongoose from "mongoose";

const goalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    category: {
      type: String,
      enum: ["Career", "Health", "Finance", "Learning", "Personal"],
      default: "Personal",
    },
    current: { type: Number, required: true, default: 0, min: 0 },
    target: { type: Number, required: true, min: 0.01 },
    unit: { type: String, required: true, trim: true, maxlength: 80, default: "milestones" },
    deadline: { type: String, trim: true, maxlength: 10, default: null },
  },
  { timestamps: true, versionKey: false }
);

goalSchema.index({ userId: 1, createdAt: -1 });

export const Goal = mongoose.model("Goal", goalSchema);
