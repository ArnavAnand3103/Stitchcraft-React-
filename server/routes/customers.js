import express from "express";
import connectDB from "../lib/db.js";
import Customer from "../models/Customer.js";
import { requireTailor } from "../middleware/auth.js";

const router = express.Router();

// GET /api/customers/stats
router.get("/stats", requireTailor, async (req, res) => {
  try {
    await connectDB();
    const filter = {
      email: { $nin: ["admin@gmail.com", "admin@stitchcraft.com"] },
      $or: [{ tailorId: req.user._id }, { tailorId: null }],
    };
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
router.get("/", requireTailor, async (req, res) => {
  try {
    await connectDB();
    const search = req.query.search || "";
    const status = req.query.status || "";

    const query = {
      email: { $nin: ["admin@gmail.com", "admin@stitchcraft.com"] },
      $or: [{ tailorId: req.user._id }, { tailorId: null }],
    };
    if (search) {
      query.$and = [
        {
          $or: [
            { name: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
          ],
        },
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
router.post("/", requireTailor, async (req, res) => {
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

    const customer = await Customer.create({
      name,
      email,
      phone,
      address,
      status,
      tailorId: req.user._id,
    });
    return res.status(201).json({ customer, message: "Customer created" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to create customer" });
  }
});

// GET /api/customers/:id
router.get("/:id", requireTailor, async (req, res) => {
  try {
    await connectDB();
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: "Customer not found" });
    if (customer.tailorId && String(customer.tailorId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden: customer belongs to another tailor" });
    }
    return res.json({ customer });
  } catch (err) {
    return res.status(400).json({ message: err.message || "Customer not found" });
  }
});

// PUT /api/customers/:id
router.put("/:id", requireTailor, async (req, res) => {
  try {
    await connectDB();
    const existing = await Customer.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Customer not found" });
    if (existing.tailorId && String(existing.tailorId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden: customer belongs to another tailor" });
    }
    const updateBody = { ...req.body };
    if (!existing.tailorId) updateBody.tailorId = req.user._id;
    const customer = await Customer.findByIdAndUpdate(req.params.id, updateBody, {
      new: true,
      runValidators: true,
    });
    return res.json({ customer, message: "Customer updated" });
  } catch (err) {
    return res.status(400).json({ message: err.message || "Failed to update customer" });
  }
});

// DELETE /api/customers/:id
router.delete("/:id", requireTailor, async (req, res) => {
  try {
    await connectDB();
    const existing = await Customer.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Customer not found" });
    if (existing.tailorId && String(existing.tailorId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden: customer belongs to another tailor" });
    }
    await Customer.findByIdAndDelete(req.params.id);
    return res.json({ message: "Customer deleted" });
  } catch (err) {
    return res.status(400).json({ message: err.message || "Failed to delete customer" });
  }
});

export default router;
