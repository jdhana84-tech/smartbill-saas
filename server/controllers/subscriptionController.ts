import { Request, Response, NextFunction } from "express";
import { PlanModel } from "../mongooseModels/PlanModel.js";
import { TransactionModel } from "../mongooseModels/TransactionModel.js";
import { SubscriptionModel } from "../mongooseModels/SubscriptionModel.js";
import { InvoiceModel } from "../mongooseModels/InvoiceModel.js";
import { logActivity } from "../services/auditService.js";
import { createNotification } from "../services/notificationService.js";

export const processPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { planId } = req.body;
    // @ts-ignore
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const plan = await PlanModel.findById(planId);
    if (!plan) {
      return res.status(404).json({ message: "Plan not found" });
    }

    // Determine billing dates
    const startDate = new Date();
    const nextBillingDate = new Date(startDate);
    
    if (plan.billingCycle === "monthly") {
      nextBillingDate.setMonth(nextBillingDate.getMonth() + 1);
    } else {
      nextBillingDate.setFullYear(nextBillingDate.getFullYear() + 1);
    }

    // Cancel existing subscriptions
    await SubscriptionModel.updateMany({ userId, status: "active" }, { status: "cancelled" });

    // Create Subscription
    const newSub = await SubscriptionModel.create({
      userId,
      planId: plan._id,
      status: "active",
      startDate,
      nextBillingDate
    });

    const mockPaymentRef = "MOCK_PAY_" + Math.random().toString(36).substring(2, 10).toUpperCase();

    // Create Transaction
    const newTransaction = await TransactionModel.create({
      userId,
      planId: plan._id,
      subscriptionId: newSub._id,
      amount: plan.price,
      status: "success",
      paymentReference: mockPaymentRef
    });

    const newInvoice = await InvoiceModel.create({
      invoiceId: "INV-" + Math.random().toString(36).substring(2, 8).toUpperCase(),
      userId,
      planId: plan._id,
      amount: plan.price,
      status: "PAID"
    });

    await logActivity(userId, "PLAN_PURCHASE", `User purchased ${plan.name} plan for $${plan.price}`, { planId: plan._id, subscriptionId: newSub._id });
    await createNotification(userId, "Subscription Active", `Your ${plan.name} plan is now active!`, "subscription_activated", "/dashboard");
    await createNotification(userId, "Invoice Generated", `A new invoice for ${plan.name} ($${plan.price}) has been generated.`, "invoice_generated", "/invoices");

    res.json({
      success: true,
      status: "SUCCESS",
      message: "Mock payment successful",
      subscription: {
        id: newSub._id,
        status: newSub.status,
        planId: newSub.planId,
        startDate: newSub.startDate,
        nextBillingDate: newSub.nextBillingDate
      },
      invoice: {
        id: newInvoice.invoiceId,
        amount: plan.price,
        planName: plan.name,
        date: newTransaction.createdAt,
        reference: mockPaymentRef
      }
    });
  } catch (error) {
    console.error("Payment error:", error);
    next(error);
  }
};

export const getMySubscriptions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // @ts-ignore
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const activeSubscription = await SubscriptionModel.findOne({ userId, status: "active" });
    const myTransactions = await TransactionModel.find({ userId }).sort({ createdAt: -1 });

    let planDetails = null;
    if (activeSubscription) {
      planDetails = await PlanModel.findById(activeSubscription.planId);
    }

    res.json({
      subscription: activeSubscription,
      plan: planDetails,
      transactions: myTransactions
    });
  } catch (error) {
    console.error("Get subscriptions error:", error);
    next(error);
  }
};

export const getAllSubscriptions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const subscriptions = await SubscriptionModel.find().populate("userId", "name email").populate("planId", "name price");
    res.json({ subscriptions });
  } catch (error) {
    console.error("Get all subscriptions error:", error);
    next(error);
  }
};
