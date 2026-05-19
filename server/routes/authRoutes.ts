import { Router } from "express";
import { signup, login, getMe } from "../controllers/authController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { signupSchema, loginSchema } from "../validation/authValidation.js";

const router = Router();

router.post("/signup", validateRequest(signupSchema), signup);
router.post("/login", validateRequest(loginSchema), login);
router.get("/me", authenticateToken, getMe);

export default router;
