import mongoose from "mongoose";

const TicketMessageSchema = new mongoose.Schema({
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const TicketSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  priority: { 
    type: String, 
    enum: ["low", "medium", "high", "urgent"], 
    default: "medium" 
  },
  status: { 
    type: String, 
    enum: ["open", "in_progress", "resolved", "closed"], 
    default: "open" 
  },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  staffId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  messages: [TicketMessageSchema],
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: "Organization" }
}, { timestamps: true });

export const TicketModel = mongoose.model("Ticket", TicketSchema);
