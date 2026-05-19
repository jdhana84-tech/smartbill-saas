import mongoose, { Schema } from 'mongoose';

const userSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["super_admin", "admin", "staff", "customer"], default: "customer" },
  status: { type: String, enum: ["active", "suspended"], default: "active" },
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: "Organization" },
}, { timestamps: true });

export const UserModel = mongoose.model('User', userSchema);
