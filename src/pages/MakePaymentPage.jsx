"use client";

import { useState, useEffect, useCallback } from "react";
import {
  CreditCard,
  CheckCircle2,
  IndianRupee,
  X,
  ChevronDown,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/layout/DashboardLayout";
import orderService from "@/services/orderService";
import paymentService from "@/services/paymentService";
import { getErrorMessage } from "@/services/api";
import { useAuth } from "@/components/providers/AuthProvider";

const PAYMENT_METHODS = ["Razorpay", "Cash", "UPI", "Card"];

const METHOD_INFO = {
  Razorpay:
    "Pay securely via Razorpay Test Mode (supports Test Cards, Test UPI like success@razorpay, & Netbanking).",
  Cash: "Payment will be recorded as a cash transaction.",
  UPI: "Demo UPI payment — no real transaction will occur. For demonstration purposes only.",
  Card: "Demo card payment — no real transaction will occur. No card details are stored.",
};

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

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

function AmountRow({ label, value, highlight }) {
  return (
    <div
      className={`flex items-center justify-between py-2 ${
        highlight ? "font-semibold text-[#29221F]" : "text-[#898078]"
      }`}
    >
      <span className="text-sm">{label}</span>
      <span className={`text-sm font-mono ${highlight ? "text-[#29221F]" : ""}`}>
        ₹{Number(value || 0).toLocaleString("en-IN")}
      </span>
    </div>
  );
}

export default function MakePaymentPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [paidForSelected, setPaidForSelected] = useState(0);

  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Razorpay");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null); // holds last payment response

  // Load customer's orders (only ones with totalAmount > 0 and not Cancelled)
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const data = await orderService.getOrders();
      const eligible = (data.orders || []).filter(
        (o) => o.orderStatus !== "Cancelled"
      );
      setOrders(eligible);
      if (eligible.length > 0) {
        setSelectedOrderId(String(eligible[0]._id));
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Recompute paid amount whenever selected order changes
  useEffect(() => {
    if (!selectedOrderId) {
      setSelectedOrder(null);
      setPaidForSelected(0);
      return;
    }
    const o = orders.find((x) => String(x._id) === selectedOrderId);
    setSelectedOrder(o || null);

    // Fetch payments for this order to get accurate paid amount
    paymentService
      .getPayments()
      .then((data) => {
        const orderPayments = (data.payments || []).filter(
          (p) =>
            String(p.orderId?._id || p.orderId) === selectedOrderId &&
            p.paymentStatus === "Successful"
        );
        const paid = orderPayments.reduce((sum, p) => sum + p.amount, 0);
        setPaidForSelected(paid);
      })
      .catch(() => setPaidForSelected(0));
  }, [selectedOrderId, orders]);

  const totalAmt = selectedOrder?.totalAmount || 0;
  const remaining = Math.max(0, totalAmt - paidForSelected);
  const isFullyPaid = totalAmt > 0 && remaining <= 0;

  const handleRazorpayPayment = async (parsedAmount) => {
    const loaded = await loadRazorpayScript();
    if (!loaded || !window.Razorpay) {
      toast.error("Unable to load Razorpay Checkout. Please check your internet connection.");
      return;
    }

    try {
      setSubmitting(true);
      const { razorpayOrder, keyId } = await paymentService.createRazorpayOrder({
        orderId: selectedOrderId,
        amount: parsedAmount,
      });

      const checkoutKey = keyId || import.meta.env.VITE_RAZORPAY_KEY_ID;
      if (!checkoutKey) {
        toast.error("Razorpay Key ID is missing.");
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: checkoutKey,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency || "INR",
        name: "StitchCraft Atelier",
        description: `Order #${shortId(selectedOrderId)} — ${
          selectedOrder?.bookingId?.garmentType || "Bespoke Tailoring"
        }`,
        order_id: razorpayOrder.id,
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          contact: String(user?.phone || "").replace(/\D/g, "").length >= 10
            ? String(user?.phone || "").replace(/\D/g, "").slice(-10)
            : "",
        },
        notes: {
          orderId: selectedOrderId,
        },
        theme: {
          color: "#B89A68",
        },
        handler: async (response) => {
          try {
            const verified = await paymentService.verifyRazorpayPayment({
              orderId: selectedOrderId,
              amount: parsedAmount,
              note,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setSuccess(verified.payment);
            toast.success("Razorpay payment verified and recorded!");
            setAmount("");
            setNote("");
            setPaidForSelected((prev) => prev + parsedAmount);
            fetchOrders();
          } catch (err) {
            toast.error(getErrorMessage(err));
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
          },
        },
      });

      rzp.on("payment.failed", (resp) => {
        toast.error(resp?.error?.description || "Razorpay payment failed. Please try again.");
        setSubmitting(false);
      });

      rzp.open();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const parsed = Number(amount);
    if (!parsed || parsed <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    if (totalAmt > 0 && parsed > remaining) {
      toast.error(`Amount cannot exceed remaining balance of ₹${remaining}`);
      return;
    }

    if (paymentMethod === "Razorpay") {
      if (parsed < 1) {
        toast.error("Minimum Razorpay payment amount is ₹1");
        return;
      }
      await handleRazorpayPayment(parsed);
      return;
    }

    try {
      setSubmitting(true);
      const data = await paymentService.createPayment({
        orderId: selectedOrderId,
        amount: parsed,
        paymentMethod,
        note,
      });
      setSuccess(data.payment);
      toast.success("Payment recorded successfully!");
      setAmount("");
      setNote("");
      // Refresh paid amount
      setPaidForSelected((prev) => prev + parsed);
      fetchOrders();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout defaultTab="payments">
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#B89A68] border-t-transparent" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout defaultTab="payments">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#29221F]">
            Make Payment
          </h1>
          <p className="mt-1 text-sm text-[#898078]">
            Record a payment for your tailoring order.
          </p>
        </div>

        {/* Success confirmation */}
        {success && (
          <div className="rounded-2xl border border-green-200 bg-green-50 p-6 space-y-2">
            <div className="flex items-center gap-3">
              <CheckCircle2 size={24} className="text-green-600 shrink-0" />
              <div>
                <p className="font-semibold text-green-800">Payment Recorded!</p>
                <p className="text-sm text-green-700">
                  ₹{Number(success.amount).toLocaleString("en-IN")} via{" "}
                  {success.paymentMethod} — {success.paymentStatus}
                </p>
                {success.razorpayPaymentId && (
                  <p className="text-xs font-mono text-green-700 mt-0.5">
                    Razorpay Payment ID: {success.razorpayPaymentId}
                  </p>
                )}
              </div>
              <button
                className="ml-auto rounded-lg p-1 text-green-600 hover:bg-green-100"
                onClick={() => setSuccess(null)}
              >
                <X size={16} />
              </button>
            </div>
          </div>
        )}

        {orders.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE5DE] bg-white p-16 text-center shadow-sm space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F6F2]">
              <CreditCard size={28} className="text-[#B89A68]" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#29221F]">
              No Orders Found
            </h3>
            <p className="text-sm text-[#898078]">
              You need an active order before making a payment.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Order selector */}
            <div className="rounded-2xl border border-[#EAE5DE] bg-white p-6 shadow-sm space-y-4">
              <h2 className="font-semibold text-[#29221F]">Select Order</h2>
              <div className="relative">
                <select
                  value={selectedOrderId}
                  onChange={(e) => {
                    setSelectedOrderId(e.target.value);
                    setSuccess(null);
                  }}
                  className="w-full appearance-none rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 pr-10 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
                >
                  {orders.map((o) => (
                    <option key={o._id} value={String(o._id)}>
                      #{shortId(o._id)} — {o.bookingId?.garmentType || "Order"} (
                      {o.orderStatus})
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#898078]"
                />
              </div>

              {/* Order amount summary */}
              {selectedOrder && (
                <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 divide-y divide-[#EAE5DE]">
                  <AmountRow label="Total Order Amount" value={totalAmt} />
                  <AmountRow label="Amount Paid" value={paidForSelected} />
                  <AmountRow
                    label="Remaining Balance"
                    value={remaining}
                    highlight
                  />
                  {selectedOrder.bookingId?.garmentType && (
                    <div className="pt-2 pb-1 text-xs text-[#898078]">
                      Garment: {selectedOrder.bookingId.garmentType}
                      {selectedOrder.deliveryDate
                        ? ` · Delivery: ${formatDate(selectedOrder.deliveryDate)}`
                        : ""}
                    </div>
                  )}
                </div>
              )}

              {totalAmt === 0 && selectedOrder && (
                <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                  The tailor has not set a total amount for this order yet. You can still record a payment.
                </p>
              )}

              {isFullyPaid && (
                <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
                  ✓ This order is fully paid.
                </div>
              )}
            </div>

            {/* Payment form */}
            {!isFullyPaid && (
              <div className="rounded-2xl border border-[#EAE5DE] bg-white p-6 shadow-sm space-y-4">
                <h2 className="font-semibold text-[#29221F]">Payment Details</h2>

                {/* Amount */}
                <div>
                  <label className="block text-xs font-semibold text-[#898078] mb-1.5">
                    Amount (₹)
                    {remaining > 0 && (
                      <span className="ml-1 font-normal text-[#898078]">
                        — max ₹{remaining.toLocaleString("en-IN")}
                      </span>
                    )}
                  </label>
                  <div className="relative">
                    <IndianRupee
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#898078]"
                    />
                    <input
                      type="number"
                      min="1"
                      max={remaining > 0 ? remaining : undefined}
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="Enter amount"
                      required
                      className="w-full rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] py-3 pl-9 pr-4 text-sm text-[#29221F] placeholder:text-[#898078] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
                    />
                  </div>
                  {remaining > 0 && amount && Number(amount) > 0 && (
                    <p className="mt-1 text-xs text-[#898078]">
                      After this payment: ₹
                      {Math.max(0, remaining - Number(amount)).toLocaleString("en-IN")}{" "}
                      remaining
                    </p>
                  )}
                </div>

                {/* Payment method */}
                <div>
                  <label className="block text-xs font-semibold text-[#898078] mb-2">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {PAYMENT_METHODS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPaymentMethod(m)}
                        className={`rounded-xl border py-3 text-sm font-semibold transition-all ${
                          paymentMethod === m
                            ? "border-[#B89A68] bg-[#B89A68]/10 text-[#29221F]"
                            : "border-[#EAE5DE] bg-white text-[#898078] hover:border-[#B89A68]/50"
                        }`}
                      >
                        {m === "Razorpay" ? "Razorpay (Test)" : m}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-[#898078] bg-[#F8F6F2] rounded-xl px-3 py-2 border border-[#EAE5DE] flex items-center gap-2">
                    {paymentMethod === "Razorpay" && (
                      <ShieldCheck size={15} className="text-[#B89A68] shrink-0" />
                    )}
                    <span>{METHOD_INFO[paymentMethod]}</span>
                  </p>
                </div>

                {/* Optional note */}
                <div>
                  <label className="block text-xs font-semibold text-[#898078] mb-1.5">
                    Reference / Note{" "}
                    <span className="font-normal">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g. UPI Ref: 123456 or Cash received"
                    maxLength={120}
                    className="w-full rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 text-sm text-[#29221F] placeholder:text-[#898078] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || !selectedOrderId || !amount}
                  className="w-full rounded-xl bg-[#B89A68] py-3.5 text-sm font-semibold text-white shadow-md hover:bg-[#a0885a] transition-colors disabled:opacity-60"
                >
                  {submitting
                    ? paymentMethod === "Razorpay"
                      ? "Opening Razorpay Checkout…"
                      : "Recording Payment…"
                    : paymentMethod === "Razorpay"
                    ? `Pay ${amount ? `₹${Number(amount).toLocaleString("en-IN")} ` : ""}with Razorpay`
                    : "Record Payment"}
                </button>

                <p className="text-center text-xs text-[#898078]">
                  {paymentMethod === "Razorpay"
                    ? "Razorpay Test Mode enabled — use Test Card or success@razorpay UPI."
                    : "This is a demonstration payment. No real transaction occurs."}
                </p>
              </div>
            )}
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
