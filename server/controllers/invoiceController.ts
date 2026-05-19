import { Request, Response, NextFunction } from "express";
import { InvoiceModel } from "../mongooseModels/InvoiceModel.js";

// Get user invoices
export const getMyInvoices = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // @ts-ignore
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const myInvoices = await InvoiceModel.find({ userId }).sort({ createdAt: -1 });
    res.json({ invoices: myInvoices });
  } catch (error) {
    console.error("Get invoices error:", error);
    next(error);
  }
};

// Get single invoice
export const getInvoiceById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // @ts-ignore
    const userId = req.user?.id;
    // @ts-ignore
    const role = req.user?.role;
    const { id } = req.params;

    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const invoice = await InvoiceModel.findOne({ invoiceId: id });
    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    // Only allow if user owns the invoice or is admin/staff
    if (invoice.userId.toString() !== userId && role !== "admin" && role !== "staff") {
      return res.status(403).json({ message: "Forbidden" });
    }

    res.json({ invoice });
  } catch (error) {
    console.error("Get single invoice error:", error);
    next(error);
  }
};

// Admin: Get all invoices
export const getAllInvoices = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const invoices = await InvoiceModel.find().sort({ createdAt: -1 });
    res.json({ invoices });
  } catch (error) {
    console.error("Get all invoices error:", error);
    next(error);
  }
};
