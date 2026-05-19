import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export type Role = "super_admin" | "admin" | "staff" | "customer";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-for-development";

// Extended Request type to hold user info
export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: Role;
  };
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Format: Bearer <token>

  if (!token) {
    return res.status(401).json({ message: "Access denied. No token provided." });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; role: Role };
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ message: "Invalid or expired token." });
  }
};

export const requireRole = (roles: Role[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      console.log("[AuthMiddleware] Unauthorized: No user in request");
      return res.status(401).json({ message: "Authentication required." });
    }

    console.log(`[AuthMiddleware] Checking role: ${req.user.role} against allowed roles: ${roles.join(", ")}`);

    if (!roles.includes(req.user.role)) {
      console.log(`[AuthMiddleware] Forbidden: User role ${req.user.role} not in allowed list`);
      return res.status(403).json({ message: "Forbidden. Insufficient permissions." });
    }

    console.log(`[AuthMiddleware] Access granted for role: ${req.user.role}`);
    next();
  };
};
