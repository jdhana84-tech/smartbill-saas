import { Request, Response, NextFunction } from "express";
import { PlanModel } from "../mongooseModels/PlanModel.js";

// Public API: Get all plans
export const getPlans = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const dbPlans = await PlanModel.find();
    const plans = dbPlans.map(plan => ({
      id: plan._id.toString(),
      name: plan.name,
      price: plan.price,
      features: plan.features,
      billingCycle: plan.billingCycle,
      createdAt: (plan as any).createdAt,
    }));
    res.json({ plans });
  } catch (error) {
    console.error("Get plans error:", error);
    next(error);
  }
};

// Admin API: Create a plan
export const createPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, price, features, billingCycle } = req.body;

    const newPlanDb = await PlanModel.create({
      name,
      price: Number(price),
      features: Array.isArray(features) ? features : features.split(",").map((f: string) => f.trim()),
      billingCycle,
    });

    // Enterprise Logging
    // @ts-ignore
    const initiatorId = req.user?.id;
    const { logActivity } = await import("../services/auditService.js");
    await logActivity(initiatorId, "PLAN_CREATED", `New pricing plan created: ${name} ($${price}/mo)`);

    const newPlan = {
      id: newPlanDb._id.toString(),
      name: newPlanDb.name,
      price: newPlanDb.price,
      features: newPlanDb.features,
      billingCycle: newPlanDb.billingCycle,
      createdAt: (newPlanDb as any).createdAt,
    };

    res.status(201).json({ message: "Plan created successfully.", plan: newPlan });
  } catch (error) {
    console.error("Create plan error:", error);
    next(error);
  }
};

// Admin API: Update a plan
export const updatePlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { name, price, features, billingCycle } = req.body;

    const updatedPlanDb = await PlanModel.findByIdAndUpdate(
      id,
      {
        ...(name !== undefined && { name }),
        ...(price !== undefined && { price: Number(price) }),
        ...(features !== undefined && { features: Array.isArray(features) ? features : features.split(",").map((f: string) => f.trim()) }),
        ...(billingCycle !== undefined && { billingCycle }),
      },
      { new: true }
    );

    if (!updatedPlanDb) {
      return res.status(404).json({ message: "Plan not found." });
    }

    // Enterprise Logging
    // @ts-ignore
    const initiatorId = req.user?.id;
    const { logActivity } = await import("../services/auditService.js");
    await logActivity(initiatorId, "PLAN_UPDATED", `Pricing plan updated: ${updatedPlanDb.name} ($${updatedPlanDb.price}/mo)`, { planId: id });

    const updatedPlan = {
      id: updatedPlanDb._id.toString(),
      name: updatedPlanDb.name,
      price: updatedPlanDb.price,
      features: updatedPlanDb.features,
      billingCycle: updatedPlanDb.billingCycle,
      createdAt: (updatedPlanDb as any).createdAt,
    };

    res.json({ message: "Plan updated successfully.", plan: updatedPlan });
  } catch (error) {
    console.error("Update plan error:", error);
    next(error);
  }
};

// Admin API: Delete a plan
export const deletePlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const deletedPlan = await PlanModel.findByIdAndDelete(id);
    
    if (!deletedPlan) {
      return res.status(404).json({ message: "Plan not found." });
    }

    // Enterprise Logging
    // @ts-ignore
    const initiatorId = req.user?.id;
    const { logActivity } = await import("../services/auditService.js");
    await logActivity(initiatorId, "PLAN_DELETED", `Pricing plan deleted: ${deletedPlan.name}`, { planId: id });

    res.json({ message: "Plan deleted successfully." });
  } catch (error) {
    console.error("Delete plan error:", error);
    next(error);
  }
};
