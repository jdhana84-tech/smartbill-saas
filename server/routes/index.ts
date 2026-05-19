import { Router } from "express";
import healthRoutes from "./healthRoutes.js";
import authRoutes from "./authRoutes.js";
import planRoutes from "./planRoutes.js";
import subscriptionRoutes from "./subscriptionRoutes.js";
import invoiceRoutes from "./invoiceRoutes.js";
import analyticsRoutes from "./analyticsRoutes.js";
import searchRoutes from "./searchRoutes.js";
import userRoutes from "./userRoutes.js";
import enterpriseRoutes from "./enterpriseRoutes.js";
import organizationRoutes from "./organizationRoutes.js";
import ticketRoutes from "./ticketRoutes.js";
import { processPayment } from "../controllers/subscriptionController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/plans", planRoutes);
router.use("/subscriptions", subscriptionRoutes);
router.use("/invoices", invoiceRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/search", searchRoutes);
router.use("/users", userRoutes);
router.use("/enterprise", enterpriseRoutes);
router.use("/organizations", organizationRoutes);
router.use("/tickets", ticketRoutes);
// router.post("/pay", ... ) removed

export default router;
