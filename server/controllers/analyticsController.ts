import { Request, Response, NextFunction } from "express";
import { UserModel } from "../mongooseModels/UserModel.js";
import { SubscriptionModel } from "../mongooseModels/SubscriptionModel.js";
import { TransactionModel } from "../mongooseModels/TransactionModel.js";
import { InvoiceModel } from "../mongooseModels/InvoiceModel.js";

export const getAnalytics = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // 1. Core KPIs
    const totalUsers = await UserModel.countDocuments();
    
    const revenueAggregation = await InvoiceModel.aggregate([
      { $match: { status: "PAID" } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);
    const totalRevenue = revenueAggregation.length > 0 ? revenueAggregation[0].total : 0;

    const activeSubscriptionsCount = await SubscriptionModel.countDocuments({ status: "active" });
    const cancelledSubscriptionsCount = await SubscriptionModel.countDocuments({ status: { $in: ["cancelled", "expired"] } });
    
    // Active Users (Unique users with an active subscription)
    const activeUsersList = await SubscriptionModel.distinct("userId", { status: "active" });
    const activeUsers = activeUsersList.length;

    // Churn Rate
    const totalSubscribersEver = activeSubscriptionsCount + cancelledSubscriptionsCount;
    const churnRate = totalSubscribersEver > 0 
      ? parseFloat(((cancelledSubscriptionsCount / totalSubscribersEver) * 100).toFixed(1)) 
      : 0;

    // Conversion Rate
    const payingUsersList = await SubscriptionModel.distinct("userId");
    const conversionRate = totalUsers > 0 
      ? parseFloat(((payingUsersList.length / totalUsers) * 100).toFixed(1)) 
      : 0;

    const pendingInvoices = await InvoiceModel.countDocuments({ status: "UNPAID" });

    // 2. Revenue Trend (Last 6 Months)
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const now = new Date();
    
    const last6Months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      last6Months.push({
        name: months[d.getMonth()],
        month: d.getMonth(),
        year: d.getFullYear(),
        revenue: 0,
        users: 0,
        subscriptions: 0
      });
    }

    // Populate Revenue Trend
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const monthlyRevenueData = await InvoiceModel.aggregate([
      { 
        $match: { 
          status: "PAID",
          createdAt: { $gte: sixMonthsAgo }
        } 
      },
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            year: { $year: "$createdAt" }
          },
          total: { $sum: "$amount" }
        }
      }
    ]);

    monthlyRevenueData.forEach(item => {
      const targetMonth = last6Months.find(m => m.month === (item._id.month - 1) && m.year === item._id.year);
      if (targetMonth) targetMonth.revenue = item.total;
    });

    // Populate User Growth Trend
    const monthlyUserData = await UserModel.aggregate([
      { 
        $match: { 
          createdAt: { $gte: sixMonthsAgo }
        } 
      },
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            year: { $year: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      }
    ]);

    monthlyUserData.forEach(item => {
      const targetMonth = last6Months.find(m => m.month === (item._id.month - 1) && m.year === item._id.year);
      if (targetMonth) targetMonth.users = item.count;
    });

    // 3. Plan Distribution
    const planDistributionAggregation = await SubscriptionModel.aggregate([
      { $match: { status: "active" } },
      {
        $lookup: {
          from: "plans",
          localField: "planId",
          foreignField: "_id",
          as: "plan"
        }
      },
      { $unwind: "$plan" },
      {
        $group: {
          _id: "$plan.name",
          value: { $sum: 1 }
        }
      },
      { $project: { name: "$_id", value: 1, _id: 0 } }
    ]);

    // Format Trend Data for Charts
    const revenueTrend = last6Months.map(m => ({ 
      name: m.name, 
      revenue: m.revenue,
      target: Math.max(m.revenue * 1.2, 500) // Dynamic target based on real history or min
    }));

    const userGrowth = last6Months.map(m => ({ 
      name: m.name, 
      users: m.users 
    }));

    // Calculate MRR/ARR
    const activeSubs = await SubscriptionModel.find({ status: "active" }).populate("planId");
    let mrr = 0;
    activeSubs.forEach(sub => {
      const plan = sub.planId as any;
      if (plan && typeof plan.price === 'number') {
        if (plan.billingCycle === 'monthly') {
          mrr += plan.price;
        } else if (plan.billingCycle === 'yearly') {
          mrr += (plan.price / 12);
        }
      }
    });

    res.json({
      metrics: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        activeUsers,
        totalUsers,
        activeSubscriptions: activeSubscriptionsCount,
        pendingInvoices,
        churnRate,
        conversionRate,
        mrr: Math.round(mrr),
        arr: Math.round(mrr * 12)
      },
      charts: {
        revenueTrend,
        userGrowth,
        subscriptionDistribution: planDistributionAggregation.length > 0 
          ? planDistributionAggregation 
          : [{ name: "No Active Subs", value: 0 }]
      }
    });
  } catch (error) {
    console.error("Get analytics error:", error);
    next(error);
  }
};
