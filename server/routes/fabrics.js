import express from "express";
import connectDB from "../lib/db.js";
import Fabric from "../models/Fabric.js";
import { requireAuth, requireTailor } from "../middleware/auth.js";

const router = express.Router();

// GET /api/fabrics/stats
router.get("/stats", requireTailor, async (req, res) => {
  try {
    await connectDB();
    const total = await Fabric.countDocuments();
    const categories = await Fabric.distinct("category");
    const agg = await Fabric.aggregate([
      { $group: { _id: null, total: { $sum: "$availableQuantity" } } },
    ]);
    const totalMetersInStock = agg[0]?.total || 0;

    return res.json({ totalFabrics: total, categoriesCount: categories.length, totalMetersInStock });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch fabric stats" });
  }
});

// GET /api/fabrics
router.get("/", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const search = req.query.search || "";
    const category = req.query.category || "";
    const color = req.query.color || "";

    const query = {};
    if (search) query.name = { $regex: search, $options: "i" };
    if (category) query.category = category;
    if (color) query.color = { $regex: color, $options: "i" };

    const fabrics = await Fabric.find(query).sort({ createdAt: -1 });
    return res.json({ fabrics });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch fabrics" });
  }
});

// POST /api/fabrics
router.post("/", requireTailor, async (req, res) => {
  try {
    await connectDB();
    const { name, category, color, description, pricePerMeter, availableQuantity, imageUrl } =
      req.body;

    if (
      !name ||
      !category ||
      !color ||
      pricePerMeter === undefined ||
      availableQuantity === undefined
    ) {
      return res.status(400).json({
        message: "Name, category, color, price and quantity are required",
      });
    }

    const fabric = await Fabric.create({
      name,
      category,
      color,
      description,
      pricePerMeter,
      availableQuantity,
      imageUrl,
    });
    return res.status(201).json({ fabric, message: "Fabric added" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to add fabric" });
  }
});

// GET /api/fabrics/:id
router.get("/:id", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const fabric = await Fabric.findById(req.params.id);
    if (!fabric) return res.status(404).json({ message: "Fabric not found" });
    return res.json({ fabric });
  } catch (err) {
    return res.status(400).json({ message: err.message || "Fabric not found" });
  }
});

// PUT /api/fabrics/:id
router.put("/:id", requireTailor, async (req, res) => {
  try {
    await connectDB();
    const fabric = await Fabric.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!fabric) return res.status(404).json({ message: "Fabric not found" });
    return res.json({ fabric, message: "Fabric updated" });
  } catch (err) {
    return res.status(400).json({ message: err.message || "Failed to update fabric" });
  }
});

// DELETE /api/fabrics/:id
router.delete("/:id", requireTailor, async (req, res) => {
  try {
    await connectDB();
    const fabric = await Fabric.findByIdAndDelete(req.params.id);
    if (!fabric) return res.status(404).json({ message: "Fabric not found" });
    return res.json({ message: "Fabric deleted" });
  } catch (err) {
    return res.status(400).json({ message: err.message || "Failed to delete fabric" });
  }
});

export default router;
