"use client";

import { useState, useEffect, useCallback } from "react";
import { CalendarCheck, Search, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { useAuth } from "@/components/providers/AuthProvider";
import adminService from "@/services/adminService";
import { getErrorMessage } from "@/services/api";

const BOOKING_STATUSES = ["All", "Pending", "Accepted", "In Progress", "Completed", "Cancelled"];

const STATUS_BADGE = {
  Pending: "bg-amber-50 text-amber-700 border border-amber-200",
  Accepted: "bg-blue-50 text-blue-700 border border-blue-200",
  "In Progress": "bg-purple-50 text-purple-700 border border-purple-200",
  Completed: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  Cancelled: "bg-red-50 text-red-700 border border-red-200",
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
  return `#${String(id || "").slice(-6).toUpperCase()}`;
}

export default function AdminBookings() {
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      const data = await adminService.getBookings();
      setBookings(data.bookings || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "admin") {
      fetchBookings();
    }
  }, [fetchBookings, user]);

  if (authLoading || !user || user.role !== "admin") {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F8F6F2]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const q = search.trim().toLowerCase();
  const filtered = bookings.filter((b) => {
    const matchStatus = statusFilter === "All" || b.status === statusFilter;
    const matchSearch =
      !q ||
      (b.customerId?.name || "").toLowerCase().includes(q) ||
      (b.customerId?.email || "").toLowerCase().includes(q) ||
      (b.tailorId?.name || "").toLowerCase().includes(q) ||
      (b.tailorId?.email || "").toLowerCase().includes(q) ||
      (b.garmentType || "").toLowerCase().includes(q) ||
      shortId(b._id).toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  return (
    <DashboardLayout defaultTab="bookings">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
              All Bookings
            </h1>
            <p className="mt-1 text-sm text-muted">
              Platform-wide overview of all stitch bookings across every tailor.
            </p>
          </div>
          <button
            type="button"
            onClick={fetchBookings}
            disabled={loading}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-espresso shadow-soft hover:border-champagne disabled:opacity-60"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 shadow-soft lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {BOOKING_STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                  statusFilter === st
                    ? "bg-espresso text-white shadow-sm"
                    : "bg-ivory text-muted hover:text-espresso"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer or tailor..."
              className="w-full rounded-xl border border-line bg-ivory py-2.5 pl-10 pr-4 text-sm text-espresso placeholder:text-muted/60 focus:border-champagne focus:outline-none"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
          {loading ? (
            <div className="grid place-items-center py-16">
              <LoadingSpinner size="lg" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center px-6">
              <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-ivory text-champagne">
                <CalendarCheck size={22} />
              </div>
              <h3 className="font-serif text-lg font-bold text-espresso">No Bookings Found</h3>
              <p className="mt-1 text-sm text-muted">
                No stitch bookings match your current filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-ivory/70 text-xs font-semibold uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-6 py-3.5">Booking ID</th>
                    <th className="px-6 py-3.5">Customer Name</th>
                    <th className="px-6 py-3.5">Assigned Tailor</th>
                    <th className="px-6 py-3.5">Garment Type</th>
                    <th className="px-6 py-3.5">Booking Date</th>
                    <th className="px-6 py-3.5">Booking Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((b) => (
                    <tr key={b._id} className="hover:bg-ivory/40 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs font-semibold text-espresso">
                        {shortId(b._id)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-espresso">
                          {b.customerId?.name || "—"}
                        </div>
                        <div className="text-xs text-muted">{b.customerId?.email || ""}</div>
                      </td>
                      <td className="px-6 py-4">
                        {b.tailorId ? (
                          <div>
                            <div className="font-medium text-espresso">{b.tailorId.name}</div>
                            <div className="text-xs text-muted">{b.tailorId.email}</div>
                          </div>
                        ) : (
                          <span className="text-xs italic text-muted">Unassigned</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-espresso">{b.garmentType}</td>
                      <td className="px-6 py-4 text-xs text-muted">{formatDate(b.createdAt)}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            STATUS_BADGE[b.status] || "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
