import mongoose, { Schema } from 'mongoose';

const planSchema = new Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  billingCycle: { type: String, enum: ["monthly", "yearly"], required: true },
  features: [{ type: String }],
}, { timestamps: true });

export const PlanModel = mongoose.model('Plan', planSchema);
