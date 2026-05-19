import { Router } from "express";
import { processPayment, getMySubscriptions, getAllSubscriptions } from "../controllers/subscriptionController.js";
import { authenticateToken, requireRole } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { paymentSchema } from "../validation/paymentValidation.js";

const router = Router();

router.use(authenticateToken);

router.post("/pay", validateRequest(paymentSchema), processPayment);
router.get("/me", getMySubscriptions);
router.get("/all", requireRole(["admin", "staff", "super_admin"]), getAllSubscriptions);

export default router;
