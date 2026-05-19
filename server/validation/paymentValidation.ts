import { z } from "zod";

export const paymentSchema = z.object({
  body: z.object({
    planId: z.string().min(1, "Plan ID is required"),
  })
});
