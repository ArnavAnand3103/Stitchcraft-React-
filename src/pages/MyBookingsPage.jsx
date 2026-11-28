"use client";

import { useState, useEffect, useCallback } from "react";
import {
  CalendarCheck,
  Eye,
  X,
  Plus,
  ClipboardList,
} from "lucide-react";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/layout/DashboardLayout";
import bookingService from "@/services/bookingService";
import { getErrorMessage } from "@/services/api";
import { useRouter } from "next/navigation";
import Link from "next/link";

const STATUS_COLORS = {
  Pending: "bg-amber-100 text-amber-700",
  Accepted: "bg-blue-100 text-blue-700",
  "In Progress": "bg-purple-100 text-purple-700",
  Completed: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-600",
};

function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function shortId(id) {
  return String(id).slice(-6).toUpperCase();
}

export default function MyBookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      const data = await bookingService.getBookings();
      setBookings(data.bookings || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    try {
      setIsCancelling(true);
      await bookingService.updateStatus(cancelTarget._id, "Cancelled");
      toast.success("Booking cancelled");
      setCancelTarget(null);
      fetchBookings();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <DashboardLayout defaultTab="bookings">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#29221F]">
              My Bookings
            </h1>
            <p className="mt-1 text-sm text-[#898078]">
              Track all your tailoring orders and their status.
            </p>
          </div>
          <Link
            href="/book-stitch"
            className="inline-flex items-center gap-2 rounded-xl bg-[#B89A68] px-5 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#a0885a] transition-colors"
          >
            <Plus size={18} />
            New Booking
          </Link>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#B89A68] border-t-transparent" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE5DE] bg-white p-16 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F6F2]">
              <ClipboardList className="text-[#B89A68]" size={28} />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#29221F]">
              No Bookings Yet
            </h3>
            <p className="mt-2 text-sm text-[#898078]">
              You haven&apos;t placed any stitch bookings yet.
            </p>
            <Link
              href="/book-stitch"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#B89A68] px-5 py-3 text-sm font-semibold text-white hover:bg-[#a0885a] transition-colors"
            >
              <Plus size={16} />
              Book Now
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#EAE5DE] bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#EAE5DE] bg-[#F8F6F2]">
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-[#898078]">
                      Booking ID
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-[#898078]">
                      Garment
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-[#898078]">
                      Fabric
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-[#898078]">
                      Delivery Date
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-[#898078]">
                      Booked On
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-[#898078]">
                      Status
                    </th>
                    <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-[#898078]">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE5DE]">
                  {bookings.map((b) => (
                    <tr key={b._id} className="hover:bg-[#F8F6F2]/60 transition-colors">
                      <td className="px-5 py-4 font-mono text-xs text-[#898078]">
                        #{shortId(b._id)}
                      </td>
                      <td className="px-5 py-4 font-medium text-[#29221F]">
                        {b.garmentType}
                      </td>
                      <td className="px-5 py-4 text-[#898078]">
                        {b.fabricId ? b.fabricId.name : "—"}
                      </td>
                      <td className="px-5 py-4 text-[#898078]">
                        {formatDate(b.deliveryDate)}
                      </td>
                      <td className="px-5 py-4 text-[#898078]">
                        {formatDate(b.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                            STATUS_COLORS[b.status] || "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setViewing(b)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE5DE] px-3 py-1.5 text-xs font-medium text-[#29221F] hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors"
                          >
                            <Eye size={13} />
                            View
                          </button>
                          {b.status === "Pending" && (
                            <button
                              onClick={() => setCancelTarget(b)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <X size={13} />
                              Cancel
                            </button>
                          )}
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
                  Booking Details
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
                <DetailItem label="Garment Type" value={viewing.garmentType} />
                <DetailItem
                  label="Status"
                  value={
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        STATUS_COLORS[viewing.status] || "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {viewing.status}
                    </span>
                  }
                />
                <DetailItem
                  label="Delivery Date"
                  value={formatDate(viewing.deliveryDate)}
                />
                <DetailItem
                  label="Booked On"
                  value={formatDate(viewing.createdAt)}
                />
              </div>

              {viewing.fabricId && (
                <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-4">
                  <p className="text-xs font-semibold text-[#898078] mb-1">
                    Fabric
                  </p>
                  <p className="text-sm font-medium text-[#29221F]">
                    {viewing.fabricId.name}
                  </p>
                  <p className="text-xs text-[#898078]">
                    {viewing.fabricId.category} · {viewing.fabricId.color} ·
                    ₹{viewing.fabricId.pricePerMeter}/m
                  </p>
                </div>
              )}

              {viewing.measurementId && (
                <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-4">
                  <p className="text-xs font-semibold text-[#898078] mb-1">
                    Measurement
                  </p>
                  <p className="text-sm font-medium text-[#29221F]">
                    {viewing.measurementId.garmentType}
                  </p>
                  {viewing.measurementId.chest && (
                    <p className="text-xs text-[#898078]">
                      Chest: {viewing.measurementId.chest} cm
                      {viewing.measurementId.waist
                        ? ` · Waist: ${viewing.measurementId.waist} cm`
                        : ""}
                    </p>
                  )}
                </div>
              )}

              {viewing.instructions && (
                <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-4">
                  <p className="text-xs font-semibold text-[#898078] mb-1">
                    Instructions
                  </p>
                  <p className="text-sm text-[#29221F]">{viewing.instructions}</p>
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

      {/* Cancel Confirmation Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
              <X className="text-red-500" size={24} />
            </div>
            <h3 className="font-serif text-lg font-bold text-[#29221F]">
              Cancel Booking?
            </h3>
            <p className="mt-2 text-sm text-[#898078]">
              Are you sure you want to cancel your{" "}
              <strong>{cancelTarget.garmentType}</strong> booking? This cannot
              be undone.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={handleCancel}
                disabled={isCancelling}
                className="flex-1 rounded-xl bg-red-500 py-3 text-sm font-semibold text-white hover:bg-red-600 transition-colors disabled:opacity-60"
              >
                {isCancelling ? "Cancelling..." : "Yes, Cancel"}
              </button>
              <button
                onClick={() => setCancelTarget(null)}
                className="flex-1 rounded-xl border border-[#EAE5DE] py-3 text-sm font-semibold text-[#898078] hover:bg-[#F8F6F2] transition-colors"
              >
                Keep Booking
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
