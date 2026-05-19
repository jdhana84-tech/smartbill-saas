import mongoose from "mongoose";

const NotificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { 
    type: String, 
    enum: ["subscription_activated", "invoice_generated", "payment_success", "plan_upgraded", "user_created", "profile_updated", "system"],
    default: "system" 
  },
  isRead: { type: Boolean, default: false },
  link: { type: String }
}, { timestamps: true });

export const NotificationModel = mongoose.model("Notification", NotificationSchema);
