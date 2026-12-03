"use client";

import { useState, useEffect, useCallback } from "react";
import {
  CalendarCheck,
  Eye,
  Trash2,
  X,
  ChevronDown,
  ClipboardList,
} from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import bookingService from "@/services/bookingService";
import { getErrorMessage } from "@/services/api";
import { useAuth } from "@/components/providers/AuthProvider";
import LoadingSpinner from "@/components/common/LoadingSpinner";

const STATUSES = ["Pending", "Accepted", "In Progress", "Completed", "Cancelled"];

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

export default function AdminBookingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);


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
    if (user?.role === "tailor") {
      fetchBookings();
    }
  }, [fetchBookings, user]);

  const handleStatusChange = async (bookingId, newStatus) => {
    const id = String(bookingId);
    try {
      setUpdatingId(id);
      await bookingService.updateStatus(id, newStatus);
      toast.success(`Status updated to "${newStatus}"`);
      setBookings((prev) =>
        prev.map((b) => (String(b._id) === id ? { ...b, status: newStatus } : b))
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await bookingService.deleteBooking(deleteTarget._id);
      toast.success("Booking deleted");
      setDeleteTarget(null);
      fetchBookings();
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

  return (
    <DashboardLayout defaultTab="bookings">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#29221F]">
              Stitch Bookings
            </h1>
            <p className="mt-1 text-sm text-[#898078]">
              Manage all customer tailoring bookings.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-[#EAE5DE] bg-white px-4 py-2.5 text-sm text-[#898078]">
            <CalendarCheck size={16} className="text-[#B89A68]" />
            <span>
              {bookings.length} booking{bookings.length !== 1 ? "s" : ""}
            </span>
          </div>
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
              Bookings placed by customers will appear here.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#EAE5DE] bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#EAE5DE] bg-[#F8F6F2]">
                    <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-[#898078]">
                      ID
                    </th>
                    <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-[#898078]">
                      Customer
                    </th>
                    <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-[#898078]">
                      Garment
                    </th>
                    <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-[#898078]">
                      Fabric
                    </th>
                    <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-[#898078]">
                      Delivery
                    </th>
                    <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-[#898078]">
                      Booked
                    </th>
                    <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-[#898078]">
                      Status
                    </th>
                    <th className="px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-[#898078]">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE5DE]">
                  {bookings.map((b) => (
                    <tr key={b._id} className="hover:bg-[#F8F6F2]/60 transition-colors">
                      <td className="px-4 py-4 font-mono text-xs text-[#898078]">
                        #{shortId(b._id)}
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-[#29221F]">
                          {b.customerId?.name || "—"}
                        </p>
                        <p className="text-xs text-[#898078]">
                          {b.customerId?.email || ""}
                        </p>
                      </td>
                      <td className="px-4 py-4 font-medium text-[#29221F]">
                        {b.garmentType}
                      </td>
                      <td className="px-4 py-4 text-[#898078]">
                        {b.fabricId ? b.fabricId.name : "—"}
                      </td>
                      <td className="px-4 py-4 text-[#898078]">
                        {formatDate(b.deliveryDate)}
                      </td>
                      <td className="px-4 py-4 text-[#898078]">
                        {formatDate(b.createdAt)}
                      </td>
                      <td className="px-4 py-4">
                        <div className="relative">
                          <select
                            value={b.status}
                            onChange={(e) =>
                              handleStatusChange(String(b._id), e.target.value)
                            }
                            disabled={updatingId === String(b._id)}
                            className={`appearance-none rounded-lg border px-3 py-1.5 pr-7 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#B89A68]/30 disabled:opacity-60 cursor-pointer ${
                              STATUS_COLORS[b.status] ||
                              "bg-slate-100 text-slate-600"
                            } border-transparent`}
                          >
                            {STATUSES.map((s) => (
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
                            onClick={() => setViewing(b)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE5DE] px-3 py-1.5 text-xs font-medium text-[#29221F] hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors"
                          >
                            <Eye size={13} />
                            View
                          </button>
                          <button
                            onClick={() => setDeleteTarget(b)}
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

              {/* Customer Info */}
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
                      {viewing.measurementId.hip
                        ? ` · Hip: ${viewing.measurementId.hip} cm`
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

              {/* Status changer inside modal */}
              <div>
                <p className="text-xs font-semibold text-[#898078] mb-1">
                  Update Status
                </p>
                <div className="relative">
                  <select
                    value={viewing.status}
                    onChange={async (e) => {
                      await handleStatusChange(String(viewing._id), e.target.value);
                      setViewing((prev) =>
                        prev ? { ...prev, status: e.target.value } : null
                      );
                    }}
                    disabled={updatingId === String(viewing._id)}
                    className="w-full appearance-none rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 pr-10 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20 disabled:opacity-60"
                  >
                    {STATUSES.map((s) => (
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
              Delete Booking?
            </h3>
            <p className="mt-2 text-sm text-[#898078]">
              Booking <strong>#{shortId(deleteTarget._id)}</strong> (
              {deleteTarget.garmentType}) will be permanently deleted.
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
