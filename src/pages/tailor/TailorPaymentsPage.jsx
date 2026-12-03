"use client";

import { useState, useEffect, useCallback } from "react";
import {
  CreditCard,
  Eye,
  X,
  ClipboardList,
  Search,
  ChevronDown,
  IndianRupee,
} from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import paymentService from "@/services/paymentService";
import { getErrorMessage } from "@/services/api";
import { useAuth } from "@/components/providers/AuthProvider";
import LoadingSpinner from "@/components/common/LoadingSpinner";

const PAYMENT_STATUSES = ["Pending", "Successful", "Failed"];
const PAYMENT_METHODS = ["Cash", "UPI", "Card", "Razorpay"];

const STATUS_COLORS = {
  Pending: "bg-amber-100 text-amber-700",
  Successful: "bg-green-100 text-green-700",
  Failed: "bg-red-100 text-red-600",
};

const METHOD_COLORS = {
  Cash: "bg-emerald-50 text-emerald-700",
  UPI: "bg-blue-50 text-blue-700",
  Card: "bg-purple-50 text-purple-700",
  Razorpay: "bg-indigo-50 text-indigo-700",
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

function fmt(n) {
  return Number(n || 0).toLocaleString("en-IN");
}

export default function AdminPaymentsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");


  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      const [paymentsData, statsData] = await Promise.all([
        paymentService.getPayments(),
        paymentService.getStats(),
      ]);
      setPayments(paymentsData.payments || []);
      setStats(statsData.stats || null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "tailor") {
      fetchAll();
    }
  }, [fetchAll, user]);

  const handleStatusChange = async (paymentId, newStatus) => {
    const id = String(paymentId);
    try {
      setUpdatingId(id);
      await paymentService.updatePayment(id, { paymentStatus: newStatus });
      toast.success(`Status updated to "${newStatus}"`);
      setPayments((prev) =>
        prev.map((p) =>
          String(p._id) === id ? { ...p, paymentStatus: newStatus } : p
        )
      );
      if (viewing && String(viewing._id) === id) {
        setViewing((prev) => prev ? { ...prev, paymentStatus: newStatus } : null);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  if (authLoading || !user || user.role !== "tailor") {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F8F6F2]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Filter
  const filtered = payments.filter((p) => {
    const matchSearch =
      search.trim() === "" ||
      (p.customerId?.name || "").toLowerCase().includes(search.toLowerCase()) ||
      shortId(p._id).includes(search.toUpperCase()) ||
      shortId(p.orderId?._id || p.orderId).includes(search.toUpperCase());
    const matchMethod =
      methodFilter === "All" || p.paymentMethod === methodFilter;
    const matchStatus =
      statusFilter === "All" || p.paymentStatus === statusFilter;
    return matchSearch && matchMethod && matchStatus;
  });

  const summaryCards = stats
    ? [
        {
          label: "Total Revenue Received",
          value: `₹${fmt(stats.totalRevenue)}`,
          color: "bg-green-50 text-green-700",
        },
        {
          label: "Total Payments",
          value: stats.totalPayments,
          color: "bg-[#F8F6F2] text-[#29221F]",
        },
        {
          label: "Pending Payments",
          value: stats.pendingPayments,
          color: "bg-amber-50 text-amber-700",
        },
        {
          label: "Outstanding Amount",
          value: `₹${fmt(stats.outstanding)}`,
          color: "bg-red-50 text-red-700",
        },
      ]
    : [];

  return (
    <DashboardLayout defaultTab="payments">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#29221F]">
            Payment Management
          </h1>
          <p className="mt-1 text-sm text-[#898078]">
            View and manage all customer payment records.
          </p>
        </div>

        {/* Summary cards */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {summaryCards.map((c) => (
              <div
                key={c.label}
                className={`rounded-2xl border border-[#EAE5DE] p-4 text-center ${c.color}`}
              >
                <p className="text-xl font-bold font-mono">{c.value}</p>
                <p className="mt-0.5 text-xs font-medium">{c.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Search & filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#898078]"
            />
            <input
              type="text"
              placeholder="Search by customer name or payment/order ID…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-[#EAE5DE] bg-white py-2.5 pl-9 pr-4 text-sm text-[#29221F] placeholder:text-[#898078] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
            />
          </div>
          <div className="relative">
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="appearance-none rounded-xl border border-[#EAE5DE] bg-white py-2.5 pl-4 pr-9 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
            >
              <option value="All">All Methods</option>
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#898078]"
            />
          </div>
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none rounded-xl border border-[#EAE5DE] bg-white py-2.5 pl-4 pr-9 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
            >
              <option value="All">All Statuses</option>
              {PAYMENT_STATUSES.map((s) => (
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
              No Payments Found
            </h3>
            <p className="mt-2 text-sm text-[#898078]">
              {payments.length === 0
                ? "Payment records will appear here once customers make payments."
                : "No payments match your search or filter."}
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#EAE5DE] bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#EAE5DE] bg-[#F8F6F2]">
                    {[
                      "Payment ID",
                      "Customer",
                      "Order",
                      "Garment",
                      "Total Amt",
                      "Paid",
                      "Remaining",
                      "Method",
                      "Date",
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
                  {filtered.map((p) => (
                    <tr
                      key={p._id}
                      className="hover:bg-[#F8F6F2]/60 transition-colors"
                    >
                      <td className="px-4 py-4 font-mono text-xs text-[#898078]">
                        #{shortId(p._id)}
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-[#29221F]">
                          {p.customerId?.name || "—"}
                        </p>
                        <p className="text-xs text-[#898078]">
                          {p.customerId?.email || ""}
                        </p>
                      </td>
                      <td className="px-4 py-4 font-mono text-xs text-[#898078]">
                        #{shortId(p.orderId?._id || p.orderId)}
                      </td>
                      <td className="px-4 py-4 font-medium text-[#29221F]">
                        {p.orderId?.bookingId?.garmentType || "—"}
                      </td>
                      <td className="px-4 py-4 font-mono text-[#29221F]">
                        ₹{fmt(p.orderId?.totalAmount)}
                      </td>
                      <td className="px-4 py-4 font-mono text-green-700">
                        ₹{fmt(p.paidAmount)}
                      </td>
                      <td className="px-4 py-4 font-mono text-amber-700">
                        ₹{fmt(p.remainingAmount)}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
                            METHOD_COLORS[p.paymentMethod] ||
                            "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {p.paymentMethod}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-[#898078] whitespace-nowrap">
                        {formatDate(p.paymentDate)}
                      </td>
                      <td className="px-4 py-4">
                        <div className="relative">
                          <select
                            value={p.paymentStatus}
                            onChange={(e) =>
                              handleStatusChange(
                                String(p._id),
                                e.target.value
                              )
                            }
                            disabled={updatingId === String(p._id)}
                            className={`appearance-none rounded-lg border px-3 py-1.5 pr-7 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#B89A68]/30 disabled:opacity-60 cursor-pointer border-transparent ${
                              STATUS_COLORS[p.paymentStatus] ||
                              "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {PAYMENT_STATUSES.map((s) => (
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
                      <td className="px-4 py-4">
                        <button
                          onClick={() => setViewing(p)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE5DE] px-3 py-1.5 text-xs font-medium text-[#29221F] hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors"
                        >
                          <Eye size={13} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* View modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EAE5DE] bg-white px-6 py-4">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#29221F]">
                  Payment Details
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
                <ModalDetailItem
                  label="Customer"
                  value={viewing.customerId?.name || "—"}
                />
                <ModalDetailItem
                  label="Email"
                  value={viewing.customerId?.email || "—"}
                />
                <ModalDetailItem
                  label="Order ID"
                  value={`#${shortId(viewing.orderId?._id || viewing.orderId)}`}
                />
                <ModalDetailItem
                  label="Garment"
                  value={viewing.orderId?.bookingId?.garmentType || "—"}
                />
                <ModalDetailItem
                  label="Payment Amount"
                  value={`₹${fmt(viewing.amount)}`}
                />
                <ModalDetailItem
                  label="Method"
                  value={
                    <span
                      className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
                        METHOD_COLORS[viewing.paymentMethod] || ""
                      }`}
                    >
                      {viewing.paymentMethod}
                    </span>
                  }
                />
                <ModalDetailItem
                  label="Payment Date"
                  value={formatDate(viewing.paymentDate)}
                />
                <ModalDetailItem
                  label="Created"
                  value={formatDate(viewing.createdAt)}
                />
              </div>

              {/* Amount summary */}
              <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 space-y-1">
                <div className="flex justify-between text-xs text-[#898078]">
                  <span>Total Order Amount</span>
                  <span className="font-mono">
                    ₹{fmt(viewing.orderId?.totalAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-green-700">
                  <span>Total Paid (order)</span>
                  <span className="font-mono">₹{fmt(viewing.paidAmount)}</span>
                </div>
                <div className="flex justify-between text-xs font-semibold text-amber-700 border-t border-[#EAE5DE] pt-1">
                  <span>Remaining</span>
                  <span className="font-mono">
                    ₹{fmt(viewing.remainingAmount)}
                  </span>
                </div>
              </div>

              {viewing.note && (
                <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-4">
                  <p className="text-xs font-semibold text-[#898078] mb-1">
                    Note / Reference
                  </p>
                  <p className="text-sm text-[#29221F]">{viewing.note}</p>
                </div>
              )}

              {/* Status update */}
              <div>
                <p className="text-xs font-semibold text-[#898078] mb-1">
                  Update Status
                </p>
                <div className="relative">
                  <select
                    value={viewing.paymentStatus}
                    onChange={(e) =>
                      handleStatusChange(String(viewing._id), e.target.value)
                    }
                    disabled={updatingId === String(viewing._id)}
                    className="w-full appearance-none rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 pr-10 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20 disabled:opacity-60"
                  >
                    {PAYMENT_STATUSES.map((s) => (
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
