import { Request, Response, NextFunction } from "express";
import { NotificationModel } from "../mongooseModels/NotificationModel.js";
import { ActivityLogModel } from "../mongooseModels/ActivityLogModel.js";
import { OrganizationModel } from "../mongooseModels/OrganizationModel.js";
import { UserModel } from "../mongooseModels/UserModel.js";

// Notifications
export const getNotifications = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const notifications = await NotificationModel.find({ userId }).sort({ createdAt: -1 }).limit(50);
    res.json({ notifications });
  } catch (error) {
    next(error);
  }
};

export const markNotificationRead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await NotificationModel.findByIdAndUpdate(id, { isRead: true });
    res.json({ message: "Notification marked as read" });
  } catch (error) {
    next(error);
  }
};

// Activity Logs
export const getActivityLogs = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userRole = (req as any).user.role;
    let query = {};
    
    // Super admins see everything
    // Admins and Staff see all logs in an enterprise context
    // (In a multi-tenant system we would filter by organizationId, 
    // but for this simple enterprise SaaS demo, we permit viewing platform-wide logs for audit purposes)
    
    // If we wanted to restrict:
    // if (userRole === "customer") return res.status(403).json({ message: "Forbidden" });
    
    const logs = await ActivityLogModel.find(query)
      .populate("userId", "name email role")
      .sort({ createdAt: -1 })
      .limit(200);
      
    res.json({ logs });
  } catch (error) {
    console.error("Get activity logs error:", error);
    next(error);
  }
};

// Organizations
export const getMyOrganization = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const user = await UserModel.findById(userId).populate("organizationId");
    res.json({ organization: user?.organizationId });
  } catch (error) {
    next(error);
  }
};

export const updateOrganization = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const org = await OrganizationModel.findByIdAndUpdate(id, updateData, { new: true });
    res.json({ organization: org });
  } catch (error) {
    next(error);
  }
};

export const getAllOrganizations = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const organizations = await OrganizationModel.find().populate("ownerId", "name email");
    res.json({ organizations });
  } catch (error) {
    next(error);
  }
};
