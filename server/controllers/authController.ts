import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UserModel } from "../mongooseModels/UserModel.js";
import { logActivity } from "../services/auditService.js";
import { createNotification } from "../services/notificationService.js";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-for-development";

export const signup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user exists
    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "User with this email already exists." });
    }

    // Hash password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Force role = customer for public signup
    const assignedRole = "customer";

    // Create user
    const newUser = await UserModel.create({
      name,
      email,
      passwordHash,
      role: assignedRole,
    });

    await logActivity(newUser._id.toString(), "USER_SIGNUP", `User ${newUser.email} signed up as ${newUser.role}`);
    await createNotification(newUser._id.toString(), "Welcome to SmartBill!", "Thank you for joining our platform. Glad to have you!", "system");

    // Generate JWT
    const token = jwt.sign({ id: newUser._id, role: newUser.role }, JWT_SECRET, {
      expiresIn: "1d",
    });

    res.status(201).json({
      message: "User registered successfully.",
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    console.log(`[Auth] Attempting login for: ${email}`);

    // Find user - using regex for case-insensitive email search
    const user = await UserModel.findOne({ email: { $regex: new RegExp(`^${email}$`, "i") } });
    
    if (!user) {
      console.log(`[Auth] User not found: ${email}`);
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // Compare passwords
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      console.log(`[Auth] Invalid password for: ${email}`);
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // Generate JWT
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, {
      expiresIn: "1d",
    });

    console.log(`[Auth] Login successful: ${email} (${user.role})`);

    await logActivity(user._id.toString(), "USER_LOGIN", `User ${user.email} logged in`);

    res.json({
      message: "Logged in successfully.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    next(error);
  }
};

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // @ts-ignore - we populated this in authMiddleware
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const user = await UserModel.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      }
    });
  } catch (error) {
    console.error("GetMe error:", error);
    next(error);
  }
};
