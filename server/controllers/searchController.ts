import { Request, Response, NextFunction } from "express";
import { UserModel } from "../mongooseModels/UserModel.js";
import { PlanModel } from "../mongooseModels/PlanModel.js";
import { InvoiceModel } from "../mongooseModels/InvoiceModel.js";
import { SubscriptionModel } from "../mongooseModels/SubscriptionModel.js";

export const globalSearch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = req.query.q as string;

    if (!query || query.trim() === "") {
      return res.json({
        users: [],
        plans: [],
        invoices: [],
        subscriptions: []
      });
    }

    const regex = new RegExp(query, "i");

    const [users, plans, invoices, subscriptions] = await Promise.all([
      UserModel.find({
        $or: [
          { name: regex },
          { email: regex }
        ]
      }).limit(5).select("name email role"),
      
      PlanModel.find({
        name: regex
      }).limit(5).select("name price"),
      
      InvoiceModel.find({
        invoiceId: regex
      }).limit(5).select("invoiceId amount status"),
      
      SubscriptionModel.find({
        status: regex
      }).populate("userId", "name").populate("planId", "name").limit(5)
    ]);

    res.json({
      users,
      plans,
      invoices,
      subscriptions
    });
  } catch (error) {
    console.error("Global search error:", error);
    next(error);
  }
};
