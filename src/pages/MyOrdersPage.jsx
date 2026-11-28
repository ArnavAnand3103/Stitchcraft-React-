"use client";

import { useState, useEffect, useCallback } from "react";
import {
  PackageCheck,
  Plus,
  Eye,
  X,
  ClipboardList,
  CheckCircle2,
  Circle,
} from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";
import DashboardLayout from "@/components/layout/DashboardLayout";
import orderService from "@/services/orderService";
import bookingService from "@/services/bookingService";
import { getErrorMessage } from "@/services/api";

// Order progress steps shown to the customer
const PROGRESS_STEPS = [
  { key: "Order Placed", label: "Order Placed" },
  { key: "Accepted", label: "Booking Accepted" },
  { key: "Trial Completed", label: "Trial Completed" },
  { key: "Stitching In Progress", label: "Stitching In Progress" },
  { key: "Ready for Delivery", label: "Ready for Delivery" },
  { key: "Completed", label: "Completed" },
];

const STATUS_COLORS = {
  "Order Placed": "bg-slate-100 text-slate-700",
  Accepted: "bg-blue-100 text-blue-700",
  "Trial Completed": "bg-purple-100 text-purple-700",
  "Stitching In Progress": "bg-amber-100 text-amber-700",
  "Ready for Delivery": "bg-cyan-100 text-cyan-700",
  Completed: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-600",
};

function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function shortId(id) {
  return String(id).slice(-6).toUpperCase();
}

// Returns the index of the current status in PROGRESS_STEPS (-1 if Cancelled)
function getStepIndex(status) {
  return PROGRESS_STEPS.findIndex((s) => s.key === status);
}

function OrderProgressBar({ status }) {
  if (status === "Cancelled") {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600 text-center">
        This order has been cancelled.
      </div>
    );
  }

  const currentIndex = getStepIndex(status);

  return (
    <div className="w-full overflow-x-auto">
      <div className="flex items-start gap-0 min-w-max">
        {PROGRESS_STEPS.map((step, idx) => {
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          return (
            <div key={step.key} className="flex items-center">
              {/* Step */}
              <div className="flex flex-col items-center gap-1.5" style={{ minWidth: 90 }}>
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all ${
                    isDone
                      ? "border-green-500 bg-green-500 text-white"
                      : isCurrent
                      ? "border-[#B89A68] bg-[#B89A68] text-white"
                      : "border-[#EAE5DE] bg-white text-[#898078]"
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 size={16} />
                  ) : isCurrent ? (
                    <span className="h-3 w-3 rounded-full bg-white block" />
                  ) : (
                    <Circle size={14} />
                  )}
                </div>
                <p
                  className={`text-center text-[10px] font-medium leading-tight ${
                    isDone
                      ? "text-green-600"
                      : isCurrent
                      ? "text-[#29221F] font-semibold"
                      : "text-[#898078]"
                  }`}
                >
                  {step.label}
                </p>
              </div>

              {/* Connector line between steps */}
              {idx < PROGRESS_STEPS.length - 1 && (
                <div
                  className={`h-0.5 w-8 mt-3.5 self-start ${
                    idx < currentIndex ? "bg-green-500" : "bg-[#EAE5DE]"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [eligibleBookings, setEligibleBookings] = useState([]);
  const [selectedBookingId, setSelectedBookingId] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const data = await orderService.getOrders();
      setOrders(data.orders || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const openCreateOrder = async () => {
    try {
      // Load accepted/in-progress bookings that don't yet have an order
      const data = await bookingService.getBookings();
      const allBookings = data.bookings || [];

      // Filter bookings that are eligible (Accepted or In Progress) and not already ordered
      const orderedBookingIds = new Set(
        orders.map((o) => String(o.bookingId?._id || o.bookingId))
      );
      const eligible = allBookings.filter(
        (b) =>
          (b.status === "Accepted" || b.status === "In Progress" || b.status === "Completed") &&
          !orderedBookingIds.has(String(b._id))
      );

      setEligibleBookings(eligible);
      setSelectedBookingId(eligible.length > 0 ? String(eligible[0]._id) : "");
      setCreating(true);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleCreateOrder = async () => {
    if (!selectedBookingId) {
      toast.error("Please select a booking");
      return;
    }
    try {
      setIsCreating(true);
      await orderService.createOrder({ bookingId: selectedBookingId });
      toast.success("Order created successfully");
      setCreating(false);
      fetchOrders();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <DashboardLayout defaultTab="orders">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#29221F]">
              My Orders
            </h1>
            <p className="mt-1 text-sm text-[#898078]">
              Track the progress of your tailoring orders.
            </p>
          </div>
          <button
            onClick={openCreateOrder}
            className="inline-flex items-center gap-2 rounded-xl bg-[#B89A68] px-5 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#a0885a] transition-colors"
          >
            <Plus size={18} />
            Track New Order
          </button>
        </div>

        {/* Orders */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#B89A68] border-t-transparent" />
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE5DE] bg-white p-16 text-center shadow-sm space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F6F2]">
              <PackageCheck size={28} className="text-[#B89A68]" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#29221F]">
              No Orders Yet
            </h3>
            <p className="text-sm text-[#898078]">
              Create an order from an accepted booking to track its progress.
            </p>
            <button
              onClick={openCreateOrder}
              className="inline-flex items-center gap-2 rounded-xl bg-[#B89A68] px-5 py-3 text-sm font-semibold text-white hover:bg-[#a0885a] transition-colors"
            >
              <Plus size={16} />
              Track New Order
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="rounded-2xl border border-[#EAE5DE] bg-white shadow-sm p-6 space-y-4"
              >
                {/* Order header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F8F6F2]">
                      <PackageCheck size={20} className="text-[#B89A68]" />
                    </div>
                    <div>
                      <p className="text-xs font-mono text-[#898078]">
                        Order #{shortId(order._id)}
                      </p>
                      <p className="text-base font-semibold text-[#29221F]">
                        {order.bookingId?.garmentType || "—"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        STATUS_COLORS[order.orderStatus] || "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {order.orderStatus}
                    </span>
                    <button
                      onClick={() => setViewing(order)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE5DE] px-3 py-1.5 text-xs font-medium text-[#29221F] hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors"
                    >
                      <Eye size={13} />
                      Details
                    </button>
                  </div>
                </div>

                {/* Quick info row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-3">
                    <p className="text-[#898078] mb-0.5">Fabric</p>
                    <p className="font-medium text-[#29221F]">
                      {order.bookingId?.fabricId?.name || "—"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-3">
                    <p className="text-[#898078] mb-0.5">Booked On</p>
                    <p className="font-medium text-[#29221F]">
                      {formatDate(order.bookingId?.createdAt)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-3">
                    <p className="text-[#898078] mb-0.5">Expected Delivery</p>
                    <p className="font-medium text-[#29221F]">
                      {formatDate(order.deliveryDate || order.bookingId?.deliveryDate)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-3">
                    <p className="text-[#898078] mb-0.5">Order Created</p>
                    <p className="font-medium text-[#29221F]">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="pt-2">
                  <p className="text-xs font-semibold text-[#898078] mb-3">
                    Order Progress
                  </p>
                  <OrderProgressBar status={order.orderStatus} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Order Modal */}
      {creating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#EAE5DE] px-6 py-4">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#29221F]">
                  Track New Order
                </h2>
                <p className="text-xs text-[#898078] mt-0.5">
                  Select an accepted booking to create an order
                </p>
              </div>
              <button
                onClick={() => setCreating(false)}
                className="rounded-lg p-2 text-[#898078] hover:bg-[#F8F6F2] transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {eligibleBookings.length === 0 ? (
                <div className="text-center py-6 space-y-2">
                  <ClipboardList size={32} className="mx-auto text-[#B89A68]" />
                  <p className="text-sm font-medium text-[#29221F]">
                    No eligible bookings
                  </p>
                  <p className="text-xs text-[#898078]">
                    You need an Accepted, In Progress or Completed booking to create an order.
                  </p>
                  <Link
                    href="/my-bookings"
                    className="inline-block mt-2 text-xs font-semibold text-[#B89A68] underline"
                  >
                    View My Bookings
                  </Link>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#898078] mb-2">
                      Select Booking
                    </label>
                    <select
                      value={selectedBookingId}
                      onChange={(e) => setSelectedBookingId(e.target.value)}
                      className="w-full rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
                    >
                      {eligibleBookings.map((b) => (
                        <option key={b._id} value={String(b._id)}>
                          #{shortId(b._id)} — {b.garmentType} ({b.status})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={handleCreateOrder}
                      disabled={isCreating}
                      className="flex-1 rounded-xl bg-[#B89A68] py-3 text-sm font-semibold text-white hover:bg-[#a0885a] transition-colors disabled:opacity-60"
                    >
                      {isCreating ? "Creating..." : "Create Order"}
                    </button>
                    <button
                      onClick={() => setCreating(false)}
                      className="flex-1 rounded-xl border border-[#EAE5DE] py-3 text-sm font-semibold text-[#898078] hover:bg-[#F8F6F2] transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* View Order Details Modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EAE5DE] bg-white px-6 py-4">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#29221F]">
                  Order Details
                </h2>
                <p className="text-xs text-[#898078] mt-0.5">
                  #{shortId(viewing._id)}
                </p>
              </div>
              <button
                onClick={() => setViewing(null)}
                className="rounded-lg p-2 text-[#898078] hover:bg-[#F8F6F2] transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <ModalDetailItem label="Garment Type" value={viewing.bookingId?.garmentType || "—"} />
                <ModalDetailItem
                  label="Order Status"
                  value={
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        STATUS_COLORS[viewing.orderStatus] || "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {viewing.orderStatus}
                    </span>
                  }
                />
                <ModalDetailItem
                  label="Expected Delivery"
                  value={formatDate(viewing.deliveryDate || viewing.bookingId?.deliveryDate)}
                />
                <ModalDetailItem
                  label="Order Created"
                  value={formatDate(viewing.createdAt)}
                />
              </div>

              {viewing.bookingId?.fabricId && (
                <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-4">
                  <p className="text-xs font-semibold text-[#898078] mb-1">Fabric Details</p>
                  <p className="text-sm font-medium text-[#29221F]">
                    {viewing.bookingId.fabricId.name}
                  </p>
                  <p className="text-xs text-[#898078]">
                    {viewing.bookingId.fabricId.category}
                    {viewing.bookingId.fabricId.color
                      ? ` · ${viewing.bookingId.fabricId.color}`
                      : ""}
                    {viewing.bookingId.fabricId.pricePerMeter
                      ? ` · ₹${viewing.bookingId.fabricId.pricePerMeter}/m`
                      : ""}
                  </p>
                </div>
              )}

              {viewing.trialId && (
                <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-4">
                  <p className="text-xs font-semibold text-[#898078] mb-1">Trial Info</p>
                  <p className="text-sm font-medium text-[#29221F]">
                    Status: {viewing.trialId.status}
                  </p>
                  {viewing.trialId.confirmedDate && (
                    <p className="text-xs text-[#898078]">
                      Confirmed: {formatDate(viewing.trialId.confirmedDate)}
                      {viewing.trialId.confirmedTime
                        ? ` at ${viewing.trialId.confirmedTime}`
                        : ""}
                    </p>
                  )}
                </div>
              )}

              {/* Progress tracker */}
              <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-4">
                <p className="text-xs font-semibold text-[#898078] mb-3">Order Progress</p>
                <OrderProgressBar status={viewing.orderStatus} />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setViewing(null)}
                  className="rounded-xl border border-[#EAE5DE] px-5 py-2.5 text-sm font-semibold text-[#898078] hover:bg-[#F8F6F2] transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

function ModalDetailItem({ label, value }) {
  return (
    <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-3">
      <p className="text-xs text-[#898078] mb-0.5">{label}</p>
      <div className="text-sm font-medium text-[#29221F]">{value}</div>
    </div>
  );
}
