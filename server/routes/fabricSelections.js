import express from "express";
import connectDB from "../lib/db.js";
import Fabric from "../models/Fabric.js";
import FabricSelection from "../models/FabricSelection.js";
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

// GET /api/fabric-selections/my
router.get("/my", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const user = req.user;
    const selections = await FabricSelection.find({ userId: user._id })
      .populate("fabricId")
      .sort({ createdAt: -1 });

    const totalCost = selections.reduce((sum, item) => sum + (item.totalPrice || 0), 0);
    const totalMeters = selections.reduce((sum, item) => sum + (item.quantity || 0), 0);

    return res.json({
      selections,
      count: selections.length,
      totalCost: Number(totalCost.toFixed(2)),
      totalMeters: Number(totalMeters.toFixed(2)),
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch fabric selections" });
  }
});

// GET /api/fabric-selections/all (Tailor only)
router.get("/all", requireTailor, async (req, res) => {
  try {
    await connectDB();
    const selections = await FabricSelection.find({
      $or: [{ tailorId: req.user._id }, { tailorId: null }],
    })
      .populate("fabricId")
      .populate("userId", "name email phone")
      .populate("customerId", "name email phone")
      .sort({ createdAt: -1 });

    const totalRevenue = selections.reduce((sum, item) => sum + (item.totalPrice || 0), 0);
    const totalMetersSelected = selections.reduce((sum, item) => sum + (item.quantity || 0), 0);

    const distinctUserIds = new Set(
      selections
        .map((s) => String(s.userId?._id || s.customerId?._id || s.userId || ""))
        .filter(Boolean)
    );

    return res.json({
      selections,
      count: selections.length,
      totalRevenue: Number(totalRevenue.toFixed(2)),
      totalMetersSelected: Number(totalMetersSelected.toFixed(2)),
      uniqueCustomers: distinctUserIds.size,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch all fabric selections" });
  }
});

// POST /api/fabric-selections
router.post("/", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const user = req.user;
    const { fabricId, notes, selectedColor, selectedColors } = req.body;
    const quantity = Number(req.body.quantity);

    if (!fabricId) {
      return res.status(400).json({ message: "Valid fabric ID is required" });
    }

    if (isNaN(quantity) || quantity <= 0) {
      return res.status(400).json({ message: "Please specify a quantity greater than 0 meters" });
    }

    const fabric = await Fabric.findById(fabricId);
    if (!fabric) {
      return res.status(404).json({ message: "Fabric not found in catalog" });
    }

    if (quantity > fabric.availableQuantity) {
      return res.status(400).json({
        message: `Requested quantity (${quantity}m) exceeds available stock (${fabric.availableQuantity}m)`,
      });
    }

    let normalizedColors = [];
    if (Array.isArray(selectedColors)) {
      normalizedColors = selectedColors
        .map((c) => String(c || "").trim())
        .filter(Boolean);
    } else if (typeof selectedColor === "string" && selectedColor.trim()) {
      normalizedColors = selectedColor
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean);
    }

    if (normalizedColors.length === 0 && fabric.color) {
      normalizedColors = [String(fabric.color).trim()];
    }

    // Deduplicate case-insensitively while preserving display casing
    const dedupedColors = [];
    const seen = new Set();
    for (const col of normalizedColors) {
      const key = col.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        dedupedColors.push(col);
      }
    }

    let targetUser = user;
    if (user.role === "tailor" || user.role === "admin") {
      const customerUser = await User.findOne({ role: "customer" });
      if (customerUser) {
        targetUser = customerUser;
      }
    }

    const customer = await getOrCreateCustomerForUser(targetUser);
    const pricePerMeter = fabric.pricePerMeter;
    const totalPrice = Number((pricePerMeter * quantity).toFixed(2));

    const selection = await FabricSelection.create({
      userId: targetUser._id,
      customerId: customer._id,
      tailorId: req.body.tailorId || (user.role === "tailor" ? user._id : null),
      fabricId: fabric._id,
      quantity,
      selectedColor: dedupedColors.join(", "),
      selectedColors: dedupedColors,
      pricePerMeter,
      totalPrice,
      notes: notes ? String(notes).trim() : "",
    });

    const populated = await FabricSelection.findById(selection._id)
      .populate("fabricId")
      .populate("userId", "name email phone")
      .populate("customerId", "name email phone");

    return res.status(201).json({
      selection: populated,
      message: `${fabric.name} (${quantity}m) added to your selected fabrics`,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to select fabric" });
  }
});

// DELETE /api/fabric-selections/:id
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const user = req.user;
    const { id } = req.params;

    const selection = await FabricSelection.findById(id);
    if (!selection) {
      return res.status(404).json({ message: "Selected fabric record not found" });
    }

    if (
      String(selection.userId) !== String(user._id) &&
      (user.role !== "tailor" || (selection.tailorId && String(selection.tailorId) !== String(user._id)))
    ) {
      return res.status(403).json({ message: "Forbidden" });
    }

    await selection.deleteOne();
    return res.json({ message: "Fabric selection removed successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to remove fabric selection" });
  }
});

export default router;
