import { Request, Response } from "express";
import { getSystemStatus } from "../services/healthService.js";

export const checkHealth = (req: Request, res: Response) => {
  const status = getSystemStatus();
  res.json({
    message: "SmartBill API is running successfully",
    status,
    timestamp: new Date().toISOString()
  });
};
