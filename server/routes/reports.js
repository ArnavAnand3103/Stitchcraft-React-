import express from "express";
import connectDB from "../lib/db.js";
import User from "../models/User.js";
import Booking, { BOOKING_STATUSES } from "../models/Booking.js";
import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import Fabric, { FABRIC_CATEGORIES } from "../models/Fabric.js";
import { requireTailorOrAdmin } from "../middleware/auth.js";

const router = express.Router();

// GET /api/reports/overview
router.get("/overview", requireTailorOrAdmin, async (req, res) => {
  try {
    await connectDB();
    const [totalCustomers, totalTailors, totalBookings, totalCompletedOrders, revenueResult] =
      await Promise.all([
        User.countDocuments({ role: "customer" }),
        User.countDocuments({ role: "tailor" }),
        Booking.countDocuments(),
        Order.countDocuments({ orderStatus: "Completed" }),
        Payment.aggregate([
          { $match: { paymentStatus: "Successful" } },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ]),
      ]);

    const totalRevenue = revenueResult[0]?.total || 0;

    return res.json({
      totalCustomers,
      totalTailors,
      totalBookings,
      totalCompletedOrders,
      totalRevenue,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch overview report" });
  }
});

// GET /api/reports/revenue
router.get("/revenue", requireTailorOrAdmin, async (req, res) => {
  try {
    await connectDB();
    const [totalResult, countResult, monthlyAgg] = await Promise.all([
      Payment.aggregate([
        { $match: { paymentStatus: "Successful" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Payment.countDocuments({ paymentStatus: "Successful" }),
      Payment.aggregate([
        { $match: { paymentStatus: "Successful" } },
        {
          $group: {
            _id: {
              year: { $year: "$paymentDate" },
              month: { $month: "$paymentDate" },
            },
            revenue: { $sum: "$amount" },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
    ]);

    const totalRevenue = totalResult[0]?.total || 0;
    const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const monthly = monthlyAgg.map(({ _id, revenue }) => ({
      month: `${monthNames[_id.month - 1]} ${_id.year}`,
      revenue,
    }));

    return res.json({
      totalRevenue,
      totalSuccessfulPayments: countResult,
      monthly,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch revenue report" });
  }
});

// GET /api/reports/bookings
router.get("/bookings", requireTailorOrAdmin, async (req, res) => {
  try {
    await connectDB();
    const statusAgg = await Booking.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const statusMap = {};
    BOOKING_STATUSES.forEach((s) => {
      statusMap[s] = 0;
    });
    statusAgg.forEach(({ _id, count }) => {
      if (_id) statusMap[_id] = count;
    });

    const total = Object.values(statusMap).reduce((a, b) => a + b, 0);

    return res.json({
      total,
      byStatus: statusMap,
      pending: statusMap["Pending"] || 0,
      accepted: statusMap["Accepted"] || 0,
      inProgress: statusMap["In Progress"] || 0,
      completed: statusMap["Completed"] || 0,
      cancelled: statusMap["Cancelled"] || 0,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch bookings report" });
  }
});

// GET /api/reports/customers
router.get("/customers", requireTailorOrAdmin, async (req, res) => {
  try {
    await connectDB();
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [total, newThisMonth, recent] = await Promise.all([
      User.countDocuments({ role: "customer" }),
      User.countDocuments({ role: "customer", createdAt: { $gte: startOfMonth } }),
      User.find({ role: "customer" })
        .select("name email phone createdAt")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
    ]);

    return res.json({
      total,
      newThisMonth,
      recent,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch customers report" });
  }
});

// GET /api/reports/fabrics
router.get("/fabrics", requireTailorOrAdmin, async (req, res) => {
  try {
    await connectDB();
    const [total, outOfStock, categoryAgg] = await Promise.all([
      Fabric.countDocuments(),
      Fabric.countDocuments({ availableQuantity: 0 }),
      Fabric.aggregate([
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    const available = total - outOfStock;
    const categoryMap = {};
    FABRIC_CATEGORIES.forEach((c) => {
      categoryMap[c] = 0;
    });
    categoryAgg.forEach(({ _id, count }) => {
      if (_id) categoryMap[_id] = count;
    });

    const byCategory = Object.entries(categoryMap).map(([name, count]) => ({
      name,
      count,
    }));

    return res.json({
      total,
      available,
      outOfStock,
      byCategory,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch fabrics report" });
  }
});

export default router;
