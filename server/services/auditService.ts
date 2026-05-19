import { ActivityLogModel } from "../mongooseModels/ActivityLogModel.js";

export const logActivity = async (userId: string, action: string, details?: string, metadata?: any) => {
  try {
    await ActivityLogModel.create({
      userId,
      action,
      details,
      metadata
    });
  } catch (error) {
    console.error("Audit log failed:", error);
  }
};
