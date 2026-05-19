import mongoose, { Schema } from 'mongoose';

const transactionSchema = new Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  planId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: true },
  subscriptionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription', required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['success', 'failed', 'pending'], default: 'success' },
  paymentReference: { type: String, required: true },
}, { timestamps: true });

export const TransactionModel = mongoose.model('Transaction', transactionSchema);
