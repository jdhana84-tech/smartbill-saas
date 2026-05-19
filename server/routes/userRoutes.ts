import { Router } from "express";
import { 
  getAllUsers, 
  getUserById, 
  updateUserRole, 
  deleteUser, 
  createUser, 
  updateUserStatus 
} from "../controllers/userController.js";
import { authenticateToken, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticateToken);

// Admin and Staff can view users
router.get("/", requireRole(["admin", "staff", "super_admin"]), getAllUsers);
router.post("/", requireRole(["admin", "super_admin"]), createUser);
router.get("/:id", requireRole(["admin", "staff", "super_admin"]), getUserById);

// Only Admin can update roles, status or delete users
router.patch("/:id/role", requireRole(["admin", "super_admin"]), updateUserRole);
router.patch("/:id/status", requireRole(["admin", "super_admin"]), updateUserStatus);
router.delete("/:id", requireRole(["admin", "super_admin"]), deleteUser);

export default router;
