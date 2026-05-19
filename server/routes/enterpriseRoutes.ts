import { Router } from "express";
import { 
  getNotifications, 
  markNotificationRead, 
  getActivityLogs, 
  getMyOrganization, 
  updateOrganization, 
  getAllOrganizations 
} from "../controllers/enterpriseController.js";
import { authenticateToken, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticateToken);

// Notifications
router.get("/notifications", getNotifications);
router.patch("/notifications/:id/read", markNotificationRead);

// Audit Logs
router.get("/activity-logs", requireRole(["super_admin", "admin", "staff"]), getActivityLogs);

// Organizations
router.get("/organization", getMyOrganization);
router.patch("/organization/:id", requireRole(["super_admin", "admin"]), updateOrganization);

export default router;
