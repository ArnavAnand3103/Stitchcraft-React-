import express from "express";
import { requireAdmin } from "../middleware/auth.js";
import {
  getAdminDashboard,
  getAdminTailors,
  getAdminTailorById,
  updateTailorApproval,
  getTailorWorkspace,
  getAdminUsers,
  getAdminBookings,
  getAdminOrders,
} from "../controllers/adminController.js";

const router = express.Router();

// Protect every /api/admin route with strict admin authorization
router.use(requireAdmin);

router.get("/dashboard", getAdminDashboard);
router.get("/tailors", getAdminTailors);
router.get("/tailors/:id", getAdminTailorById);
router.patch("/tailors/:id/approval", updateTailorApproval);
router.get("/tailors/:id/workspace", getTailorWorkspace);
router.get("/users", getAdminUsers);
router.get("/bookings", getAdminBookings);
router.get("/orders", getAdminOrders);

export default router;
