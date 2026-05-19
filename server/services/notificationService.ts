import { NotificationModel } from "../mongooseModels/NotificationModel.js";

type NotificationType = "subscription_activated" | "invoice_generated" | "payment_success" | "plan_upgraded" | "user_created" | "profile_updated" | "system";

export const createNotification = async (userId: string, title: string, message: string, type: NotificationType = "system", link?: string) => {
  try {
    await NotificationModel.create({
      userId,
      title,
      message,
      type,
      link
    });
  } catch (error) {
    console.error("Notification creation failed:", error);
  }
};
