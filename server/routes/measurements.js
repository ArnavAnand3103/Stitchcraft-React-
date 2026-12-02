import express from "express";
import connectDB from "../lib/db.js";
import Measurement from "../models/Measurement.js";
import Customer from "../models/Customer.js";
import User from "../models/User.js";
import { requireAuth, requireTailor } from "../middleware/auth.js";

const router = express.Router();

const getOrCreateCustomerForUser = async (user) => {
  const email = String(user.email || "").toLowerCase().trim();
  let customer = await Customer.findOne({
    $or: [{ email }, { email: user.email }],
  });
  if (!customer) {
    customer = await Customer.create({
      name: user.name || "Customer",
      email,
      phone: user.phone || "—",
      status: "active",
    });
  }
  return customer;
};

// GET /api/measurements/stats
router.get("/stats", requireTailor, async (req, res) => {
  try {
    await connectDB();
    const scope = { $or: [{ tailorId: req.user._id }, { tailorId: null }] };
    const total = await Measurement.countDocuments(scope);
    const customerIds = await Measurement.distinct("customerId", scope);
    const totalCustomersMeasured = customerIds.length;
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentMeasurements = await Measurement.countDocuments({
      ...scope,
      createdAt: { $gte: thirtyDaysAgo },
    });

    return res.json({ totalMeasurements: total, totalCustomersMeasured, recentMeasurements });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch measurement stats" });
  }
});

// GET /api/measurements/my
router.get("/my", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const customer = await getOrCreateCustomerForUser(req.user);
    const measurements = await Measurement.find({ customerId: customer._id })
      .populate("customerId", "name email")
      .sort({ createdAt: -1 });

    return res.json({ measurements });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch measurements" });
  }
});

// POST /api/measurements/my
router.post("/my", requireAuth, async (req, res) => {
  try {
    await connectDB();
    let targetUser = req.user;
    if (req.user.role === "tailor" || req.user.role === "admin") {
      const customerUser = await User.findOne({ role: "customer" });
      if (customerUser) targetUser = customerUser;
    }

    const customer = await getOrCreateCustomerForUser(targetUser);
    const { garmentType, ...rest } = req.body;
    if (!garmentType) {
      return res.status(400).json({ message: "Garment type is required" });
    }

    const measurement = await Measurement.create({
      customerId: customer._id,
      garmentType,
      ...rest,
    });

    const populated = await Measurement.findById(measurement._id).populate("customerId", "name email");
    return res.status(201).json({ measurement: populated, message: "Measurement saved" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to save measurement" });
  }
});

// PUT /api/measurements/my/:id
router.put("/my/:id", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const customer = await getOrCreateCustomerForUser(req.user);

    const measurement = await Measurement.findOne({ _id: req.params.id, customerId: customer._id });
    if (!measurement) return res.status(404).json({ message: "Measurement not found" });

    const updated = await Measurement.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("customerId", "name email");

    return res.json({ measurement: updated, message: "Measurement updated" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to update measurement" });
  }
});

// DELETE /api/measurements/my/:id
router.delete("/my/:id", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const customer = await getOrCreateCustomerForUser(req.user);

    const measurement = await Measurement.findOne({ _id: req.params.id, customerId: customer._id });
    if (!measurement) return res.status(404).json({ message: "Measurement not found" });

    await Measurement.findByIdAndDelete(req.params.id);
    return res.json({ message: "Measurement deleted" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to delete measurement" });
  }
});

// GET /api/measurements
router.get("/", requireTailor, async (req, res) => {
  try {
    await connectDB();
    const search = req.query.search || "";
    const garmentType = req.query.garmentType || "";

    let query = { $or: [{ tailorId: req.user._id }, { tailorId: null }] };
    if (garmentType) query.garmentType = garmentType;

    let measurements = await Measurement.find(query)
      .populate("customerId", "name email")
      .sort({ createdAt: -1 });

    if (search) {
      measurements = measurements.filter(
        (m) =>
          m.customerId?.name?.toLowerCase().includes(search.toLowerCase()) ||
          m.customerId?.email?.toLowerCase().includes(search.toLowerCase())
      );
    }

    return res.json({ measurements });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch measurements" });
  }
});

// POST /api/measurements
router.post("/", requireTailor, async (req, res) => {
  try {
    await connectDB();
    const { customerId, garmentType, ...rest } = req.body;

    if (!customerId || !garmentType) {
      return res.status(400).json({ message: "Customer and garment type are required" });
    }

    const customer = await Customer.findById(customerId);
    if (!customer) return res.status(404).json({ message: "Customer not found" });

    const measurement = await Measurement.create({
      customerId,
      garmentType,
      tailorId: req.user._id,
      ...rest,
    });
    const populated = await Measurement.findById(measurement._id).populate("customerId", "name email");
    return res.status(201).json({ measurement: populated, message: "Measurement created" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to create measurement" });
  }
});

// GET /api/measurements/:id
router.get("/:id", requireTailor, async (req, res) => {
  try {
    await connectDB();
    const measurement = await Measurement.findById(req.params.id).populate("customerId", "name email");
    if (!measurement) return res.status(404).json({ message: "Measurement not found" });
    if (measurement.tailorId && String(measurement.tailorId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden: measurement belongs to another tailor" });
    }
    return res.json({ measurement });
  } catch (err) {
    return res.status(400).json({ message: err.message || "Measurement not found" });
  }
});

// PUT /api/measurements/:id
router.put("/:id", requireTailor, async (req, res) => {
  try {
    await connectDB();
    const existing = await Measurement.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Measurement not found" });
    if (existing.tailorId && String(existing.tailorId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden: measurement belongs to another tailor" });
    }
    const updateBody = { ...req.body };
    if (!existing.tailorId) updateBody.tailorId = req.user._id;
    const measurement = await Measurement.findByIdAndUpdate(req.params.id, updateBody, {
      new: true,
      runValidators: true,
    }).populate("customerId", "name email");
    return res.json({ measurement, message: "Measurement updated" });
  } catch (err) {
    return res.status(400).json({ message: err.message || "Failed to update measurement" });
  }
});

// DELETE /api/measurements/:id
router.delete("/:id", requireTailor, async (req, res) => {
  try {
    await connectDB();
    const existing = await Measurement.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Measurement not found" });
    if (existing.tailorId && String(existing.tailorId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden: measurement belongs to another tailor" });
    }
    await Measurement.findByIdAndDelete(req.params.id);
    return res.json({ message: "Measurement deleted" });
  } catch (err) {
    return res.status(400).json({ message: err.message || "Failed to delete measurement" });
  }
});

export default router;
