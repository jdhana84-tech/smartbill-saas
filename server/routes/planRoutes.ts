import { Router } from "express";
import { getPlans, createPlan, updatePlan, deletePlan } from "../controllers/planController.js";
import { authenticateToken, requireRole } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { planSchema } from "../validation/planValidation.js";

const router = Router();

// Public route to view plans
router.get("/", getPlans);

// Protected routes (Admin & Super Admin)
router.post("/", authenticateToken, requireRole(["admin", "super_admin"]), validateRequest(planSchema), createPlan);
router.put("/:id", authenticateToken, requireRole(["admin", "super_admin"]), validateRequest(planSchema), updatePlan);
router.delete("/:id", authenticateToken, requireRole(["admin", "super_admin"]), deletePlan);

export default router;
