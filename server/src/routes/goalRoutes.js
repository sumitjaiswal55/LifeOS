import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  getGoals,
  createGoal,
  getGoalById,
  updateGoal,
  deleteGoal,
} from "../controllers/goalProjectController.js";

const router = Router();
router.use(requireAuth);
router.route("/").get(getGoals).post(createGoal);
router.route("/:id").get(getGoalById).patch(updateGoal).delete(deleteGoal);

export default router;
