import { Router } from "express";
import { getAnalytics } from "../controllers/analyticsController.js";
import { authenticateToken, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticateToken);
router.use(requireRole(["admin", "staff", "super_admin"]));

router.get("/", getAnalytics);

export default router;
