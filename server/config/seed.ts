import { PlanModel } from "../mongooseModels/PlanModel.js";
import { UserModel } from "../mongooseModels/UserModel.js";
import { OrganizationModel } from "../mongooseModels/OrganizationModel.js";
import bcrypt from "bcryptjs";

export const seedPlans = async () => {
  try {
    const plansCount = await PlanModel.countDocuments();
    if (plansCount === 0) {
      console.log("Seeding default plans...");
      const defaultPlans = [
        {
          name: "Basic",
          price: 29,
          billingCycle: "monthly",
          features: ["Up to 1,000 customers", "Core billing API", "Standard dashboard", "Email support"]
        },
        {
          name: "Pro",
          price: 99,
          billingCycle: "monthly",
          features: ["Unlimited customers", "Full analytics engine", "Advanced roles system", "Priority support", "Custom branding"]
        },
        {
          name: "Enterprise",
          price: 499,
          billingCycle: "monthly",
          features: ["Custom integrations", "High-volume discount", "24/7 account manager", "SLA guarantee", "On-premise option"]
        }
      ];
      await PlanModel.insertMany(defaultPlans);
      console.log("Plans seeded successfully.");
    }
  } catch (error) {
    console.error("Error seeding plans:", error);
  }
};

export const seedUsers = async () => {
  try {
    const saltRounds = 10;
    const defaultUsers = [
      {
        name: "Super Admin",
        email: "owner@smartbill.com",
        password: "Owner@SmartBill2026!",
        role: "super_admin"
      },
      {
        name: "Admin User",
        email: "admin@smartbill.com",
        password: "Admin@SmartBill2026!",
        role: "admin"
      },
      {
        name: "Staff User",
        email: "staff@smartbill.com",
        password: "Staff@SmartBill2026!",
        role: "staff"
      },
      {
        name: "Customer User",
        email: "customer@smartbill.com",
        password: "Customer@SmartBill2026!",
        role: "customer"
      }
    ];

    for (const user of defaultUsers) {
      const existingUser = await UserModel.findOne({ email: user.email });
      if (!existingUser) {
        console.log(`Seeding user: ${user.email} (${user.role})...`);
        const hashedPassword = await bcrypt.hash(user.password, saltRounds);
        await UserModel.create({
          name: user.name,
          email: user.email,
          passwordHash: hashedPassword,
          role: user.role as any
        });
      }
    }

    console.log("Check for demo users completed.");

    // Seed default organization if it doesn't exist
    const superUser = await UserModel.findOne({ role: "super_admin" });
    if (superUser) {
      const orgExists = await OrganizationModel.findOne({ ownerId: superUser._id });
      if (!orgExists) {
        await OrganizationModel.create({
          name: "Enterprise Hub",
          slug: "enterprise-hub",
          industry: "SaaS",
          email: "admin@enterprise-hub.com",
          status: "active",
          ownerId: superUser._id
        });
        console.log("Organization seeded successfully.");
      }
    }
  } catch (error) {
    console.error("Error seeding users:", error);
  }
};
