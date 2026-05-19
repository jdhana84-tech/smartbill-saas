import { Router } from "express";
import { globalSearch } from "../controllers/searchController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", authenticateToken, globalSearch);

export default router;
