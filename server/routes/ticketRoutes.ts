import { Router } from "express";
import { 
  createTicket, 
  getTickets, 
  getTicketById, 
  addReply, 
  updateTicketStatus 
} from "../controllers/ticketController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticateToken);

router.post("/", createTicket);
router.get("/", getTickets);
router.get("/:id", getTicketById);
router.post("/:id/reply", addReply);
router.patch("/:id/status", updateTicketStatus);

export default router;
