import { Router } from "express";
import { getMyInvoices, getInvoiceById, getAllInvoices } from "../controllers/invoiceController.js";
import { authenticateToken, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticateToken);

router.get("/me", getMyInvoices);
router.get("/all", requireRole(["admin", "staff"]), getAllInvoices);
router.get("/:id", getInvoiceById);

export default router;
