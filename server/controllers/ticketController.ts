import { Request, Response, NextFunction } from "express";
import { TicketModel } from "../mongooseModels/TicketModel.js";
import { logActivity } from "../services/auditService.js";

export const createTicket = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, description, priority } = req.body;
    const customerId = (req as any).user.id;
    const organizationId = (req as any).user.organizationId;

    const ticket = await TicketModel.create({
      title,
      description,
      priority,
      customerId,
      organizationId,
      messages: [{
        senderId: customerId,
        message: description
      }]
    });

    await logActivity(customerId, "TICKET_CREATED", `Customer created support ticket: ${title}`, { ticketId: ticket._id });

    res.status(201).json({ ticket });
  } catch (error) {
    next(error);
  }
};

export const getTickets = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id: userId, role } = (req as any).user;
    let query: any = {};

    if (role === "customer") {
      query.customerId = userId;
    } else if (role === "staff") {
      // Staff might see tickets for their organization or all pending
      // For this demo, let's show all or filtered by org if needed
      // query.organizationId = (req as any).user.organizationId;
    }

    const tickets = await TicketModel.find(query)
      .populate("customerId", "name email")
      .populate("staffId", "name email")
      .sort({ updatedAt: -1 });

    res.json({ tickets });
  } catch (error) {
    next(error);
  }
};

export const getTicketById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const ticket = await TicketModel.findById(id)
      .populate("customerId", "name email")
      .populate("staffId", "name email")
      .populate("messages.senderId", "name email role");

    if (!ticket) return res.status(404).json({ message: "Ticket not found" });

    res.json({ ticket });
  } catch (error) {
    next(error);
  }
};

export const addReply = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { message } = req.body;
    const senderId = (req as any).user.id;

    const ticket = await TicketModel.findById(id);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });

    ticket.messages.push({ senderId, message } as any);
    
    // If staff replies, auto-assign if unassigned
    if ((req as any).user.role === "staff" && !ticket.staffId) {
      ticket.staffId = senderId;
    }
    
    // Update status if it was closed
    if (ticket.status === "closed") {
      ticket.status = "open";
    }

    await ticket.save();
    
    await logActivity(senderId, "TICKET_REPLY", `Added reply to ticket: ${ticket.title}`, { ticketId: id });

    res.json({ ticket });
  } catch (error) {
    next(error);
  }
};

export const updateTicketStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userId = (req as any).user.id;

    const ticket = await TicketModel.findByIdAndUpdate(id, { status }, { new: true });
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });

    await logActivity(userId, "TICKET_STATUS_CHANGED", `Changed ticket ${ticket.title} status to ${status}`, { ticketId: id, status });

    res.json({ ticket });
  } catch (error) {
    next(error);
  }
};
