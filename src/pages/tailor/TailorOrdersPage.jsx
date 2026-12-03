"use client";

import { useState, useEffect, useCallback } from "react";
import {
  PackageCheck,
  Eye,
  Trash2,
  X,
  ChevronDown,
  ClipboardList,
  Search,
} from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import orderService from "@/services/orderService";
import { getErrorMessage } from "@/services/api";
import { useAuth } from "@/components/providers/AuthProvider";
import LoadingSpinner from "@/components/common/LoadingSpinner";

const ORDER_STATUSES = [
  "Order Placed",
  "Accepted",
  "Trial Completed",
  "Stitching In Progress",
  "Ready for Delivery",
  "Completed",
  "Cancelled",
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

export default function AdminOrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Edit delivery date state inside view modal
  const [editDelivery, setEditDelivery] = useState("");
  const [editTotalAmount, setEditTotalAmount] = useState("");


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
    if (user?.role === "tailor") {
      fetchOrders();
    }
  }, [fetchOrders, user]);

  const handleStatusChange = async (orderId, newStatus) => {
    const id = String(orderId);
    try {
      setUpdatingId(id);
      await orderService.updateOrder(id, { orderStatus: newStatus });
      toast.success(`Status updated to "${newStatus}"`);
      setOrders((prev) =>
        prev.map((o) => (String(o._id) === id ? { ...o, orderStatus: newStatus } : o))
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeliverySave = async () => {
    if (!viewing) return;
    const id = String(viewing._id);
    try {
      setUpdatingId(id);
      await orderService.updateOrder(id, { deliveryDate: editDelivery });
      toast.success("Delivery date updated");
      setViewing((prev) =>
        prev ? { ...prev, deliveryDate: editDelivery } : null
      );
      setOrders((prev) =>
        prev.map((o) =>
          String(o._id) === id ? { ...o, deliveryDate: editDelivery } : o
        )
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleTotalAmountSave = async () => {
    if (!viewing) return;
    const id = String(viewing._id);
    const amt = Number(editTotalAmount);
    if (isNaN(amt) || amt < 0) {
      toast.error("Enter a valid amount");
      return;
    }
    try {
      setUpdatingId(id);
      await orderService.updateOrder(id, { totalAmount: amt });
      toast.success("Total amount updated");
      setViewing((prev) => prev ? { ...prev, totalAmount: amt } : null);
      setOrders((prev) =>
        prev.map((o) => String(o._id) === id ? { ...o, totalAmount: amt } : o)
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  const openView = (order) => {
    setViewing(order);
    setEditDelivery(
      order.deliveryDate
        ? new Date(order.deliveryDate).toISOString().split("T")[0]
        : order.bookingId?.deliveryDate
        ? new Date(order.bookingId.deliveryDate).toISOString().split("T")[0]
        : ""
    );
    setEditTotalAmount(order.totalAmount != null ? String(order.totalAmount) : "0");
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await orderService.deleteOrder(String(deleteTarget._id));
      toast.success("Order deleted");
      setDeleteTarget(null);
      fetchOrders();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  if (authLoading || !user || user.role !== "tailor") {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F8F6F2]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Summary counts
  const counts = {
    total: orders.length,
    pending: orders.filter((o) => o.orderStatus === "Order Placed").length,
    inProgress: orders.filter(
      (o) =>
        o.orderStatus === "Stitching In Progress" ||
        o.orderStatus === "Accepted" ||
        o.orderStatus === "Trial Completed"
    ).length,
    completed: orders.filter((o) => o.orderStatus === "Completed").length,
  };

  const summaryCards = [
    { label: "Total Orders", value: counts.total, color: "bg-[#F8F6F2] text-[#29221F]" },
    { label: "Pending", value: counts.pending, color: "bg-amber-50 text-amber-700" },
    { label: "In Progress", value: counts.inProgress, color: "bg-blue-50 text-blue-700" },
    { label: "Completed", value: counts.completed, color: "bg-green-50 text-green-700" },
  ];

  // Filter orders
  const filtered = orders.filter((o) => {
    const matchesSearch =
      search.trim() === "" ||
      (o.customerId?.name || "").toLowerCase().includes(search.toLowerCase()) ||
      shortId(o._id).includes(search.toUpperCase());

    const matchesStatus =
      statusFilter === "All" || o.orderStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardLayout defaultTab="orders">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#29221F]">
              Order Management
            </h1>
            <p className="mt-1 text-sm text-[#898078]">
              Track and manage all customer tailoring orders.
            </p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {summaryCards.map((c) => (
            <div
              key={c.label}
              className={`rounded-2xl border border-[#EAE5DE] p-4 text-center ${c.color}`}
            >
              <p className="text-2xl font-bold">{c.value}</p>
              <p className="mt-0.5 text-xs font-medium">{c.label}</p>
            </div>
          ))}
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#898078]"
            />
            <input
              type="text"
              placeholder="Search by customer name or order ID…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-[#EAE5DE] bg-white py-2.5 pl-9 pr-4 text-sm text-[#29221F] placeholder:text-[#898078] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
            />
          </div>
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none rounded-xl border border-[#EAE5DE] bg-white py-2.5 pl-4 pr-9 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
            >
              <option value="All">All Statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#898078]"
            />
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#B89A68] border-t-transparent" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE5DE] bg-white p-16 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F6F2]">
              <ClipboardList className="text-[#B89A68]" size={28} />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#29221F]">
              No Orders Found
            </h3>
            <p className="mt-2 text-sm text-[#898078]">
              {orders.length === 0
                ? "Customer orders will appear here once created."
                : "No orders match your search or filter."}
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#EAE5DE] bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#EAE5DE] bg-[#F8F6F2]">
                    {[
                      "Order ID",
                      "Customer",
                      "Garment",
                      "Fabric",
                      "Booked On",
                      "Delivery",
                      "Status",
                      "Actions",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-[#898078] whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE5DE]">
                  {filtered.map((o) => (
                    <tr
                      key={o._id}
                      className="hover:bg-[#F8F6F2]/60 transition-colors"
                    >
                      <td className="px-4 py-4 font-mono text-xs text-[#898078]">
                        #{shortId(o._id)}
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-[#29221F]">
                          {o.customerId?.name || "—"}
                        </p>
                        <p className="text-xs text-[#898078]">
                          {o.customerId?.email || ""}
                        </p>
                      </td>
                      <td className="px-4 py-4 font-medium text-[#29221F]">
                        {o.bookingId?.garmentType || "—"}
                      </td>
                      <td className="px-4 py-4 text-[#898078]">
                        {o.bookingId?.fabricId?.name || "—"}
                      </td>
                      <td className="px-4 py-4 text-[#898078] whitespace-nowrap">
                        {formatDate(o.bookingId?.createdAt)}
                      </td>
                      <td className="px-4 py-4 text-[#898078] whitespace-nowrap">
                        {formatDate(o.deliveryDate || o.bookingId?.deliveryDate)}
                      </td>
                      <td className="px-4 py-4">
                        <div className="relative">
                          <select
                            value={o.orderStatus}
                            onChange={(e) =>
                              handleStatusChange(String(o._id), e.target.value)
                            }
                            disabled={updatingId === String(o._id)}
                            className={`appearance-none rounded-lg border px-3 py-1.5 pr-7 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#B89A68]/30 disabled:opacity-60 cursor-pointer border-transparent ${
                              STATUS_COLORS[o.orderStatus] ||
                              "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            size={12}
                            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 opacity-60"
                          />
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openView(o)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE5DE] px-3 py-1.5 text-xs font-medium text-[#29221F] hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors"
                          >
                            <Eye size={13} />
                            View
                          </button>
                          <button
                            onClick={() => setDeleteTarget(o)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* View Details Modal */}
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
                <DetailItem
                  label="Garment Type"
                  value={viewing.bookingId?.garmentType || "—"}
                />
                <DetailItem
                  label="Status"
                  value={
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        STATUS_COLORS[viewing.orderStatus] ||
                        "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {viewing.orderStatus}
                    </span>
                  }
                />
                <DetailItem
                  label="Booked On"
                  value={formatDate(viewing.bookingId?.createdAt)}
                />
                <DetailItem
                  label="Order Created"
                  value={formatDate(viewing.createdAt)}
                />
              </div>

              {/* Customer */}
              {viewing.customerId && (
                <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-4">
                  <p className="text-xs font-semibold text-[#898078] mb-1">
                    Customer
                  </p>
                  <p className="text-sm font-medium text-[#29221F]">
                    {viewing.customerId.name}
                  </p>
                  <p className="text-xs text-[#898078]">
                    {viewing.customerId.email}
                    {viewing.customerId.phone
                      ? ` · ${viewing.customerId.phone}`
                      : ""}
                  </p>
                </div>
              )}

              {/* Fabric */}
              {viewing.bookingId?.fabricId && (
                <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-4">
                  <p className="text-xs font-semibold text-[#898078] mb-1">
                    Fabric
                  </p>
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

              {/* Total amount editor */}
              <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-4 space-y-2">
                <p className="text-xs font-semibold text-[#898078]">
                  Total Order Amount (₹)
                </p>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={editTotalAmount}
                    onChange={(e) => setEditTotalAmount(e.target.value)}
                    className="flex-1 rounded-xl border border-[#EAE5DE] bg-white px-3 py-2 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
                  />
                  <button
                    onClick={handleTotalAmountSave}
                    disabled={updatingId === String(viewing._id)}
                    className="rounded-xl bg-[#B89A68] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a0885a] transition-colors disabled:opacity-50"
                  >
                    {updatingId === String(viewing._id) ? "Saving…" : "Save"}
                  </button>
                </div>
              </div>

              {/* Delivery date editor */}
              <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-4 space-y-2">
                <p className="text-xs font-semibold text-[#898078]">
                  Delivery Date
                </p>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={editDelivery}
                    onChange={(e) => setEditDelivery(e.target.value)}
                    className="flex-1 rounded-xl border border-[#EAE5DE] bg-white px-3 py-2 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
                  />
                  <button
                    onClick={handleDeliverySave}
                    disabled={!editDelivery || updatingId === String(viewing._id)}
                    className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    {updatingId === String(viewing._id) ? "Saving…" : "Save"}
                  </button>
                </div>
              </div>

              {/* Status changer */}
              <div>
                <p className="text-xs font-semibold text-[#898078] mb-1">
                  Update Status
                </p>
                <div className="relative">
                  <select
                    value={viewing.orderStatus}
                    onChange={async (e) => {
                      await handleStatusChange(
                        String(viewing._id),
                        e.target.value
                      );
                      setViewing((prev) =>
                        prev ? { ...prev, orderStatus: e.target.value } : null
                      );
                    }}
                    disabled={updatingId === String(viewing._id)}
                    className="w-full appearance-none rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 pr-10 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20 disabled:opacity-60"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#898078]"
                  />
                </div>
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

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
              <Trash2 className="text-red-500" size={24} />
            </div>
            <h3 className="font-serif text-lg font-bold text-[#29221F]">
              Delete Order?
            </h3>
            <p className="mt-2 text-sm text-[#898078]">
              Order <strong>#{shortId(deleteTarget._id)}</strong> (
              {deleteTarget.bookingId?.garmentType || "—"}) will be permanently
              deleted.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex-1 rounded-xl bg-red-500 py-3 text-sm font-semibold text-white hover:bg-red-600 transition-colors disabled:opacity-60"
              >
                {isDeleting ? "Deleting..." : "Yes, Delete"}
              </button>
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-xl border border-[#EAE5DE] py-3 text-sm font-semibold text-[#898078] hover:bg-[#F8F6F2] transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

function DetailItem({ label, value }) {
  return (
    <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-3">
      <p className="text-xs text-[#898078] mb-0.5">{label}</p>
      <div className="text-sm font-medium text-[#29221F]">{value}</div>
    </div>
  );
}
