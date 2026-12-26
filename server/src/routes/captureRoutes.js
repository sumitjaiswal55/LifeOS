import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  getCaptures,
  createCapture,
  getCaptureById,
  updateCapture,
  deleteCapture,
} from "../controllers/captureController.js";

const router = Router();

router.use(requireAuth);

router.route("/")
  .get(getCaptures)
  .post(createCapture);

router.route("/:id")
  .get(getCaptureById)
  .patch(updateCapture)
  .delete(deleteCapture);

export default router;
