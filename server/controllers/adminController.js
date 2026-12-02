import mongoose from "mongoose";
import connectDB from "../lib/db.js";
import User from "../models/User.js";
import Customer from "../models/Customer.js";
import Measurement from "../models/Measurement.js";
import FabricSelection from "../models/FabricSelection.js";
import Booking from "../models/Booking.js";
import Trial from "../models/Trial.js";
import Order from "../models/Order.js";
import createNotification from "../lib/createNotification.js";

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(String(id || ""));
}

// GET /api/admin/dashboard
export async function getAdminDashboard(req, res) {
  try {
    await connectDB();

    const [
      totalUsers,
      totalTailors,
      pendingApprovals,
      approvedTailors,
      totalCustomers,
      totalBookings,
      pendingTailors,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "tailor" }),
      User.countDocuments({ role: "tailor", approvalStatus: "pending" }),
      User.countDocuments({ role: "tailor", approvalStatus: "approved" }),
      User.countDocuments({ role: "customer" }),
      Booking.countDocuments(),
      User.find({ role: "tailor", approvalStatus: "pending" })
        .select("-password -resetPasswordToken -resetPasswordExpires -__v")
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    return res.json({
      stats: {
        totalUsers,
        totalTailors,
        pendingApprovals,
        approvedTailors,
        totalCustomers,
        totalBookings,
      },
      pendingTailors,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to load admin dashboard" });
  }
}

// GET /api/admin/tailors
export async function getAdminTailors(req, res) {
  try {
    await connectDB();
    const search = String(req.query.search || "").trim();
    const status = String(req.query.status || "").trim().toLowerCase();

    const query = { role: "tailor" };
    if (["pending", "approved", "rejected"].includes(status)) {
      query.approvalStatus = status;
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    const [tailors, total, pending, approved, rejected] = await Promise.all([
      User.find(query)
        .select("-password -resetPasswordToken -resetPasswordExpires -__v")
        .sort({ createdAt: -1 })
        .lean(),
      User.countDocuments({ role: "tailor" }),
      User.countDocuments({ role: "tailor", approvalStatus: "pending" }),
      User.countDocuments({ role: "tailor", approvalStatus: "approved" }),
      User.countDocuments({ role: "tailor", approvalStatus: "rejected" }),
    ]);

    return res.json({
      tailors,
      stats: { total, pending, approved, rejected },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch tailors" });
  }
}

// GET /api/admin/tailors/:id
export async function getAdminTailorById(req, res) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid tailor ID" });
    }
    await connectDB();

    const tailor = await User.findOne({ _id: req.params.id, role: "tailor" })
      .select("-password -resetPasswordToken -resetPasswordExpires -__v")
      .lean();

    if (!tailor) {
      return res.status(404).json({ message: "Tailor not found" });
    }

    return res.json({ tailor });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch tailor details" });
  }
}

// PATCH /api/admin/tailors/:id/approval
export async function updateTailorApproval(req, res) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid tailor ID" });
    }
    await connectDB();

    const approvalStatus = String(req.body.approvalStatus || req.body.status || "")
      .trim()
      .toLowerCase();

    if (!["approved", "rejected", "pending"].includes(approvalStatus)) {
      return res.status(400).json({
        message: "approvalStatus must be one of: approved, rejected, pending",
      });
    }

    const tailor = await User.findOne({ _id: req.params.id, role: "tailor" });
    if (!tailor) {
      return res.status(404).json({ message: "Tailor account not found" });
    }

    tailor.approvalStatus = approvalStatus;
    await tailor.save();

    if (approvalStatus === "approved" || approvalStatus === "rejected") {
      await createNotification({
        userId: tailor._id,
        title: approvalStatus === "approved" ? "Tailor Account Approved" : "Tailor Application Rejected",
        message:
          approvalStatus === "approved"
            ? "Your tailor account has been approved by the administrator. You can now access your workspace."
            : "Your tailor account request was rejected by the administrator.",
        type: "General",
        relatedId: tailor._id,
      });
    }

    return res.json({
      tailor: tailor.toJSON(),
      message: `Tailor account ${approvalStatus} successfully`,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to update approval status" });
  }
}

// GET /api/admin/tailors/:id/workspace (view-only monitoring for admin)
export async function getTailorWorkspace(req, res) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid tailor ID" });
    }
    await connectDB();

    const tailor = await User.findOne({ _id: req.params.id, role: "tailor" })
      .select("-password -resetPasswordToken -resetPasswordExpires -__v")
      .lean();

    if (!tailor) {
      return res.status(404).json({ message: "Tailor not found" });
    }

    const tailorId = tailor._id;

    const [
      directCustomers,
      directMeasurements,
      directFabricSelections,
      bookings,
      trials,
      orders,
    ] = await Promise.all([
      Customer.find({ tailorId }).sort({ createdAt: -1 }).lean(),
      Measurement.find({ tailorId })
        .populate("customerId", "name email phone")
        .sort({ createdAt: -1 })
        .lean(),
      FabricSelection.find({ tailorId })
        .populate("fabricId", "name category color pricePerMeter")
        .populate("userId", "name email phone")
        .populate("customerId", "name email phone")
        .sort({ createdAt: -1 })
        .lean(),
      Booking.find({ tailorId })
        .populate("customerId", "name email phone")
        .populate("fabricId", "name category color pricePerMeter")
        .populate("measurementId", "garmentType")
        .sort({ createdAt: -1 })
        .lean(),
      Trial.find({ tailorId })
        .populate("customerId", "name email phone")
        .populate("bookingId", "garmentType status deliveryDate")
        .sort({ createdAt: -1 })
        .lean(),
      Order.find({ tailorId })
        .populate("customerId", "name email phone")
        .populate({
          path: "bookingId",
          select: "garmentType deliveryDate status",
        })
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    // Merge customers directly created by tailor + customer users linked to tailor's bookings/orders/trials/selections
    const customerMap = new Map();
    directCustomers.forEach((c) => {
      const key = String(c.email || c._id).toLowerCase();
      customerMap.set(key, c);
    });

    const linkedUsers = [
      ...bookings.map((b) => b.customerId),
      ...orders.map((o) => o.customerId),
      ...trials.map((t) => t.customerId),
      ...directFabricSelections.map((f) => f.userId || f.customerId),
      ...directMeasurements.map((m) => m.customerId),
    ].filter(Boolean);

    linkedUsers.forEach((u) => {
      if (u && (u.email || u._id)) {
        const key = String(u.email || u._id).toLowerCase();
        if (!customerMap.has(key)) {
          customerMap.set(key, {
            _id: u._id,
            name: u.name,
            email: u.email,
            phone: u.phone,
            createdAt: u.createdAt || tailor.createdAt,
          });
        }
      }
    });

    // Collect all User IDs, Emails, Customer IDs, and Measurement IDs associated with this tailor's clients
    const associatedUserIdSet = new Set();
    const associatedEmailSet = new Set();

    directCustomers.forEach((c) => {
      if (c.email) associatedEmailSet.add(String(c.email).toLowerCase().trim());
    });
    linkedUsers.forEach((u) => {
      if (u._id) associatedUserIdSet.add(String(u._id));
      if (u.email) associatedEmailSet.add(String(u.email).toLowerCase().trim());
    });

    const associatedEmails = Array.from(associatedEmailSet);
    const [matchedCustomerDocs, matchedUserDocs] = await Promise.all([
      associatedEmails.length
        ? Customer.find({ email: { $in: associatedEmails } }).select("_id email").lean()
        : [],
      associatedEmails.length
        ? User.find({ email: { $in: associatedEmails }, role: "customer" }).select("_id email").lean()
        : [],
    ]);

    matchedUserDocs.forEach((u) => associatedUserIdSet.add(String(u._id)));

    const associatedCustomerIdSet = new Set(
      directCustomers.map((c) => String(c._id))
    );
    matchedCustomerDocs.forEach((c) => associatedCustomerIdSet.add(String(c._id)));

    const associatedCustomerIds = Array.from(associatedCustomerIdSet);
    const associatedUserIds = Array.from(associatedUserIdSet);
    const allCustomerOrUserIds = Array.from(
      new Set([...associatedCustomerIds, ...associatedUserIds])
    );
    const linkedMeasurementIds = bookings
      .map((b) => b.measurementId?._id || b.measurementId)
      .filter(Boolean);

    // Fetch measurements recorded by this tailor OR belonging to associated customers (when unassigned)
    const measurementOr = [{ tailorId }];
    if (allCustomerOrUserIds.length) {
      measurementOr.push({ tailorId: null, customerId: { $in: allCustomerOrUserIds } });
    }
    if (linkedMeasurementIds.length) {
      measurementOr.push({ tailorId: null, _id: { $in: linkedMeasurementIds } });
    }

    // Fetch fabric selections linked to this tailor OR created by associated customers (when unassigned)
    const selectionOr = [{ tailorId }];
    if (allCustomerOrUserIds.length) {
      selectionOr.push({ tailorId: null, userId: { $in: allCustomerOrUserIds } });
      selectionOr.push({ tailorId: null, customerId: { $in: allCustomerOrUserIds } });
    }

    const [measurements, fabricSelectionsRaw] = await Promise.all([
      Measurement.find({ $or: measurementOr })
        .populate("customerId", "name email phone")
        .sort({ createdAt: -1 })
        .lean(),
      FabricSelection.find({ $or: selectionOr })
        .populate("fabricId", "name category color pricePerMeter")
        .populate("userId", "name email phone")
        .populate("customerId", "name email phone")
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    // Also include booking-linked fabrics if no separate FabricSelection exists for that (customer, fabric)
    const fabricSelections = [...fabricSelectionsRaw];
    const existingSelectionKeys = new Set(
      fabricSelectionsRaw.map(
        (fs) =>
          `${String(fs.userId?._id || fs.customerId?._id || "")}:${String(
            fs.fabricId?._id || fs.fabricId || ""
          )}`
      )
    );

    bookings.forEach((b) => {
      if (b.fabricId && b.fabricId._id) {
        const key = `${String(b.customerId?._id || "")}:${String(b.fabricId._id)}`;
        if (!existingSelectionKeys.has(key)) {
          existingSelectionKeys.add(key);
          fabricSelections.push({
            _id: `booking-fabric-${b._id}`,
            fabricId: b.fabricId,
            userId: b.customerId,
            customerId: b.customerId,
            quantity: null,
            pricePerMeter: b.fabricId.pricePerMeter,
            totalPrice: null,
            fromBooking: true,
            createdAt: b.createdAt,
          });
        }
      }
    });

    return res.json({
      tailor,
      customers: Array.from(customerMap.values()),
      measurements,
      fabricSelections,
      bookings,
      trials,
      orders,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch tailor workspace" });
  }
}

// GET /api/admin/users (all registered customers, never exposing passwords)
export async function getAdminUsers(req, res) {
  try {
    await connectDB();
    const search = String(req.query.search || "").trim();

    const query = { role: "customer" };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    const users = await User.find(query)
      .select("-password -resetPasswordToken -resetPasswordExpires -__v")
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ users });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch users" });
  }
}

// GET /api/admin/bookings (platform-wide bookings across all tailors)
export async function getAdminBookings(req, res) {
  try {
    await connectDB();
    const search = String(req.query.search || "").trim().toLowerCase();
    const status = String(req.query.status || "").trim();

    const query = {};
    if (status && status !== "All") {
      query.status = status;
    }

    let bookings = await Booking.find(query)
      .populate("customerId", "name email phone")
      .populate("tailorId", "name email phone")
      .populate("fabricId", "name category color pricePerMeter")
      .sort({ createdAt: -1 })
      .lean();

    if (search) {
      bookings = bookings.filter((b) => {
        const custName = (b.customerId?.name || "").toLowerCase();
        const custEmail = (b.customerId?.email || "").toLowerCase();
        const tailorName = (b.tailorId?.name || "").toLowerCase();
        const tailorEmail = (b.tailorId?.email || "").toLowerCase();
        const garment = (b.garmentType || "").toLowerCase();
        const shortId = String(b._id).slice(-6).toLowerCase();
        return (
          custName.includes(search) ||
          custEmail.includes(search) ||
          tailorName.includes(search) ||
          tailorEmail.includes(search) ||
          garment.includes(search) ||
          shortId.includes(search)
        );
      });
    }

    return res.json({ bookings });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch platform bookings" });
  }
}

// GET /api/admin/orders (platform-wide orders across all tailors)
export async function getAdminOrders(req, res) {
  try {
    await connectDB();
    const search = String(req.query.search || "").trim().toLowerCase();
    const status = String(req.query.status || "").trim();

    const query = {};
    if (status && status !== "All") {
      query.orderStatus = status;
    }

    let orders = await Order.find(query)
      .populate("customerId", "name email phone")
      .populate("tailorId", "name email phone")
      .populate({
        path: "bookingId",
        select: "garmentType deliveryDate fabricId",
        populate: { path: "fabricId", select: "name category color" },
      })
      .sort({ createdAt: -1 })
      .lean();

    if (search) {
      orders = orders.filter((o) => {
        const custName = (o.customerId?.name || "").toLowerCase();
        const custEmail = (o.customerId?.email || "").toLowerCase();
        const tailorName = (o.tailorId?.name || "").toLowerCase();
        const tailorEmail = (o.tailorId?.email || "").toLowerCase();
        const garment = (o.bookingId?.garmentType || "").toLowerCase();
        const shortId = String(o._id).slice(-6).toLowerCase();
        return (
          custName.includes(search) ||
          custEmail.includes(search) ||
          tailorName.includes(search) ||
          tailorEmail.includes(search) ||
          garment.includes(search) ||
          shortId.includes(search)
        );
      });
    }

    return res.json({ orders });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch platform orders" });
  }
}
