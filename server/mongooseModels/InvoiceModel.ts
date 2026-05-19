import mongoose, { Schema } from 'mongoose';

const invoiceSchema = new Schema({
  invoiceId: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  planId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['PAID', 'UNPAID', 'VOID'], default: 'PAID' },
}, { timestamps: true });

export const InvoiceModel = mongoose.model('Invoice', invoiceSchema);
