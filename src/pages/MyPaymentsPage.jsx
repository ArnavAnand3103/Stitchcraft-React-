"use client";

import { useState, useEffect, useCallback } from "react";
import {
  CreditCard,
  Eye,
  X,
  Plus,
  ClipboardList,
  IndianRupee,
} from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";
import DashboardLayout from "@/components/layout/DashboardLayout";
import paymentService from "@/services/paymentService";
import { getErrorMessage } from "@/services/api";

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

export default function MyPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState(null);

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      const data = await paymentService.getPayments();
      setPayments(data.payments || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  // Summary totals across all orders (deduplicated per order)
  // paidAmount / remainingAmount are already attached by the API
  const orderMap = {};
  payments.forEach((p) => {
    const oid = String(p.orderId?._id || p.orderId);
    if (!orderMap[oid]) {
      orderMap[oid] = {
        totalAmount: p.orderId?.totalAmount || 0,
        paidAmount: p.paidAmount || 0,
        remainingAmount: p.remainingAmount || 0,
      };
    }
  });
  const summaryTotalAmt = Object.values(orderMap).reduce((s, o) => s + o.totalAmount, 0);
  const summaryPaid = Object.values(orderMap).reduce((s, o) => s + o.paidAmount, 0);
  const summaryRemaining = Object.values(orderMap).reduce((s, o) => s + o.remainingAmount, 0);

  const summaryCards = [
    { label: "Total Amount", value: `₹${fmt(summaryTotalAmt)}`, color: "bg-[#F8F6F2] text-[#29221F]" },
    { label: "Total Paid", value: `₹${fmt(summaryPaid)}`, color: "bg-green-50 text-green-700" },
    { label: "Remaining Balance", value: `₹${fmt(summaryRemaining)}`, color: "bg-amber-50 text-amber-700" },
  ];

  return (
    <DashboardLayout defaultTab="payments">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#29221F]">
              My Payments
            </h1>
            <p className="mt-1 text-sm text-[#898078]">
              View your payment history and outstanding balances.
            </p>
          </div>
          <Link
            href="/make-payment"
            className="inline-flex items-center gap-2 rounded-xl bg-[#B89A68] px-5 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#a0885a] transition-colors"
          >
            <Plus size={18} />
            Make Payment
          </Link>
        </div>

        {/* Summary cards */}
        {payments.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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

        {/* Payments table / empty state */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#B89A68] border-t-transparent" />
          </div>
        ) : payments.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE5DE] bg-white p-16 text-center shadow-sm space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F6F2]">
              <ClipboardList size={28} className="text-[#B89A68]" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#29221F]">
              No Payments Yet
            </h3>
            <p className="text-sm text-[#898078]">
              Your payment records will appear here once you record a payment.
            </p>
            <Link
              href="/make-payment"
              className="inline-flex items-center gap-2 rounded-xl bg-[#B89A68] px-5 py-3 text-sm font-semibold text-white hover:bg-[#a0885a] transition-colors"
            >
              <Plus size={16} />
              Make Payment
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#EAE5DE] bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#EAE5DE] bg-[#F8F6F2]">
                    {[
                      "Payment ID",
                      "Order",
                      "Garment",
                      "Total Amt",
                      "Paid",
                      "Remaining",
                      "Method",
                      "Date",
                      "Status",
                      "Action",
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
                  {payments.map((p) => (
                    <tr
                      key={p._id}
                      className="hover:bg-[#F8F6F2]/60 transition-colors"
                    >
                      <td className="px-4 py-4 font-mono text-xs text-[#898078]">
                        #{shortId(p._id)}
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
                        <span
                          className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
                            STATUS_COLORS[p.paymentStatus] ||
                            "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {p.paymentStatus}
                        </span>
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

      {/* Detail modal */}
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
                  label="Payment Method"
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
                  label="Status"
                  value={
                    <span
                      className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
                        STATUS_COLORS[viewing.paymentStatus] || ""
                      }`}
                    >
                      {viewing.paymentStatus}
                    </span>
                  }
                />
                <ModalDetailItem
                  label="Payment Date"
                  value={formatDate(viewing.paymentDate)}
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
                  <span>Total Paid</span>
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
