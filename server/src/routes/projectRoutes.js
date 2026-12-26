import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  getProjects,
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
} from "../controllers/goalProjectController.js";

const router = Router();
router.use(requireAuth);
router.route("/").get(getProjects).post(createProject);
router.route("/:id").get(getProjectById).patch(updateProject).delete(deleteProject);

export default router;
