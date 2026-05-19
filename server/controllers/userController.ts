import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { UserModel } from "../mongooseModels/UserModel.js";
import { logActivity } from "../services/auditService.js";
import { createNotification } from "../services/notificationService.js";

import { SubscriptionModel } from "../mongooseModels/SubscriptionModel.js";
import { InvoiceModel } from "../mongooseModels/InvoiceModel.js";
import { ActivityLogModel } from "../mongooseModels/ActivityLogModel.js";
import { NotificationModel } from "../mongooseModels/NotificationModel.js";

export const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await UserModel.find().select("-passwordHash").sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    console.error("Get all users error:", error);
    next(error);
  }
};

export const createUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password, role } = req.body;
    // @ts-ignore
    const currentUserRole = req.user?.role;
    // @ts-ignore
    const initiatorId = req.user?.id;

    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "User with this email already exists." });
    }

    // Role Hierarchy Protection
    if (currentUserRole !== "super_admin") {
      if (role === "admin" || role === "super_admin") {
        return res.status(403).json({ message: "Only super admins can create admin accounts." });
      }
    }

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const newUser = await UserModel.create({
      name,
      email,
      passwordHash,
      role
    });

    await logActivity(initiatorId, "USER_CREATED", `Admin created user ${email} with role ${role}`, { targetUserId: newUser._id });
    await createNotification(newUser._id.toString(), "Account Created", `An administrator has created your account as ${role.replace('_', ' ')}.`, "system");

    res.status(201).json({ 
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        status: newUser.status
      }
    });
  } catch (error) {
    console.error("Create user error:", error);
    next(error);
  }
};

export const getUserById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = await UserModel.findById(id).select("-passwordHash");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ user });
  } catch (error) {
    console.error("Get user by id error:", error);
    next(error);
  }
};

export const updateUserRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    // @ts-ignore
    const currentUserRole = req.user?.role;
    // @ts-ignore
    const initiatorId = req.user?.id;

    if (!["super_admin", "admin", "staff", "customer"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const userToUpdate = await UserModel.findById(id);
    if (!userToUpdate) {
      return res.status(404).json({ message: "User not found" });
    }

    // Role Hierarchy Protection
    if (currentUserRole !== "super_admin") {
      // Non-super-admins cannot touch admins or super admins
      if (userToUpdate.role === "admin" || userToUpdate.role === "super_admin") {
        return res.status(403).json({ message: "Insufficient permissions to modify this user." });
      }
      // Non-super-admins cannot promote anyone to Admin or Super Admin
      if (role === "admin" || role === "super_admin") {
        return res.status(403).json({ message: "Insufficient permissions to assign this role." });
      }
    }

    const user = await UserModel.findByIdAndUpdate(id, { role }, { new: true }).select("-passwordHash");
    if (!user) return res.status(404).json({ message: "User not found" });

    await logActivity(initiatorId, "ROLE_CHANGE", `User ${user.email} role updated to ${role}`, { targetUserId: user._id, newRole: role });
    await createNotification(user._id.toString(), "Account Profile Updated", `Your role has been changed to ${role.replace('_', ' ')}.`, "profile_updated", "/dashboard");

    res.json({ user });
  } catch (error) {
    console.error("Update user role error:", error);
    next(error);
  }
};

export const updateUserStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    // @ts-ignore
    const currentUserRole = req.user?.role;
    // @ts-ignore
    const initiatorId = req.user?.id;

    if (!["active", "suspended"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const userToUpdate = await UserModel.findById(id);
    if (!userToUpdate) return res.status(404).json({ message: "User not found" });

    // Protection
    if (currentUserRole !== "super_admin") {
      if (userToUpdate.role === "admin" || userToUpdate.role === "super_admin") {
        return res.status(403).json({ message: "Insufficient permissions to suspend this user." });
      }
    }

    const user = await UserModel.findByIdAndUpdate(id, { status }, { new: true }).select("-passwordHash");
    
    const action = status === "active" ? "USER_ACTIVATED" : "USER_SUSPENDED";
    await logActivity(initiatorId, action, `User ${user?.email} ${status}`, { targetUserId: id });
    
    res.json({ user });
  } catch (error) {
    console.error("Update status error:", error);
    next(error);
  }
};

export const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    // @ts-ignore
    const currentUserRole = req.user?.role;
    // @ts-ignore
    const initiatorId = req.user?.id;

    const userToDelete = await UserModel.findById(id);
    if (!userToDelete) {
      return res.status(404).json({ message: "User not found" });
    }

    // Protection: Non-super-admins cannot delete Admins or Super Admins
    if (currentUserRole !== "super_admin") {
      if (userToDelete.role === "admin" || userToDelete.role === "super_admin") {
        return res.status(403).json({ message: "Insufficient permissions to delete this user." });
      }
    }

    const user = await UserModel.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Cascade Cleanup
    await Promise.all([
      SubscriptionModel.deleteMany({ userId: id }),
      InvoiceModel.deleteMany({ userId: id }),
      NotificationModel.deleteMany({ userId: id }),
      ActivityLogModel.deleteMany({ userId: id }) // Optional: keep logs or delete them
    ]);

    await logActivity(initiatorId, "USER_DELETED", `User account ${user.email} was permanently removed.`, { deletedUserId: id });

    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Delete user error:", error);
    next(error);
  }
};
