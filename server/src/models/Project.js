import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, trim: true, maxlength: 5000, default: "" },
    status: {
      type: String,
      enum: ["Backlog", "In Progress", "Done"],
      default: "Backlog",
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    deadline: { type: String, trim: true, maxlength: 10, default: null },
    milestones: [{ type: String, trim: true, maxlength: 160 }],
    completedMilestones: [{ type: Number, min: 0 }],
  },
  { timestamps: true, versionKey: false }
);

projectSchema.index({ userId: 1, createdAt: -1 });

export const Project = mongoose.model("Project", projectSchema);
