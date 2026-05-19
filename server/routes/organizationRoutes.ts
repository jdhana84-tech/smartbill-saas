import { Router } from "express";
import { 
  createOrganization, 
  getOrganizations, 
  updateOrganization, 
  deleteOrganization,
  toggleOrgStatus
} from "../controllers/organizationController.js";
import { authenticateToken, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticateToken);
router.use(requireRole(["super_admin"]));

router.post("/", createOrganization);
router.get("/", getOrganizations);
router.put("/:id", updateOrganization);
router.delete("/:id", deleteOrganization);
router.patch("/:id/status", toggleOrgStatus);

export default router;
