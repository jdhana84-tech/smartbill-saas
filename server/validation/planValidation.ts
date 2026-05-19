import { z } from "zod";

export const planSchema = z.object({
  body: z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    price: z.number().min(0, "Price must be non-negative"),
    billingCycle: z.enum(["monthly", "yearly"]),
    features: z.union([
      z.array(z.string()),
      z.string()
    ]),
  })
});
