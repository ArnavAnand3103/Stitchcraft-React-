import express from "express";
import connectDB from "../lib/db.js";
import Customer from "../models/Customer.js";
import { requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// GET /api/customers/stats
router.get("/stats", requireAdmin, async (req, res) => {
  try {
    await connectDB();
    const filter = { email: { $ne: "admin@stitchcraft.com" } };
    const total = await Customer.countDocuments(filter);
    const active = await Customer.countDocuments({ ...filter, status: "active" });
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const newCustomers = await Customer.countDocuments({
      ...filter,
      createdAt: { $gte: thirtyDaysAgo },
    });

    return res.json({ totalCustomers: total, activeCustomers: active, newCustomers });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch customer stats" });
  }
});

// GET /api/customers
router.get("/", requireAdmin, async (req, res) => {
  try {
    await connectDB();
    const search = req.query.search || "";
    const status = req.query.status || "";

    const query = {
      email: { $ne: "admin@stitchcraft.com" },
    };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }
    if (status) query.status = status;

    const customers = await Customer.find(query).sort({ createdAt: -1 });
    return res.json({ customers });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch customers" });
  }
});

// POST /api/customers
router.post("/", requireAdmin, async (req, res) => {
  try {
    await connectDB();
    const { name, email, phone, address, status } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({ message: "Name, email and phone are required" });
    }

    const existing = await Customer.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(400).json({ message: "Customer with this email already exists" });
    }

    const customer = await Customer.create({ name, email, phone, address, status });
    return res.status(201).json({ customer, message: "Customer created" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to create customer" });
  }
});

// GET /api/customers/:id
router.get("/:id", requireAdmin, async (req, res) => {
  try {
    await connectDB();
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: "Customer not found" });
    return res.json({ customer });
  } catch (err) {
    return res.status(400).json({ message: err.message || "Customer not found" });
  }
});

// PUT /api/customers/:id
router.put("/:id", requireAdmin, async (req, res) => {
  try {
    await connectDB();
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!customer) return res.status(404).json({ message: "Customer not found" });
    return res.json({ customer, message: "Customer updated" });
  } catch (err) {
    return res.status(400).json({ message: err.message || "Failed to update customer" });
  }
});

// DELETE /api/customers/:id
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    await connectDB();
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) return res.status(404).json({ message: "Customer not found" });
    return res.json({ message: "Customer deleted" });
  } catch (err) {
    return res.status(400).json({ message: err.message || "Failed to delete customer" });
  }
});

export default router;
