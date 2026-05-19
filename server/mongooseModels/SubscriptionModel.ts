import mongoose, { Schema } from 'mongoose';

const subscriptionSchema = new Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  planId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: true },
  status: { type: String, enum: ['active', 'cancelled', 'expired'], default: 'active' },
  startDate: { type: Date, default: Date.now },
  nextBillingDate: { type: Date, required: true },
}, { timestamps: true });

export const SubscriptionModel = mongoose.model('Subscription', subscriptionSchema);
