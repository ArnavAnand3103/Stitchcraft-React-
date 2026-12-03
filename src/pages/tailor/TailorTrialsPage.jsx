"use client";

import { useState, useEffect, useCallback } from "react";
import {
  CalendarClock, Eye, Trash2, X, ChevronDown, ClipboardList, RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import trialService from "@/services/trialService";
import { getErrorMessage } from "@/services/api";
import { useAuth } from "@/components/providers/AuthProvider";
import LoadingSpinner from "@/components/common/LoadingSpinner";

const STATUSES = ["Pending", "Confirmed", "Completed", "Cancelled"];

const STATUS_COLORS = {
  Pending: "bg-amber-100 text-amber-700",
  Confirmed: "bg-blue-100 text-blue-700",
  Completed: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-600",
};

function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function shortId(id) {
  return String(id).slice(-6).toUpperCase();
}

// Tomorrow as min date for confirmed date input
function getMinDate() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
}

const TIME_SLOTS = [
  "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
  "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM",
  "01:00 PM", "01:30 PM", "02:00 PM", "02:30 PM",
  "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM",
  "05:00 PM",
];

export default function AdminTrialsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [trials, setTrials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  // Confirm form state within modal
  const [confirmDate, setConfirmDate] = useState("");
  const [confirmTime, setConfirmTime] = useState("");

  const fetchTrials = useCallback(async ({ silent = false, manual = false } = {}) => {
    try {
      if (manual) setRefreshing(true);
      else if (!silent) setLoading(true);
      const data = await trialService.getTrials();
      setTrials(data.trials || []);
    } catch (err) {
      if (!silent) toast.error(getErrorMessage(err));
    } finally {
      if (manual) setRefreshing(false);
      else if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role !== "tailor") return;

    fetchTrials();

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        fetchTrials({ silent: true });
      }
    };

    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchTrials({ silent: true });
      }
    }, 10000);

    return () => {
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      clearInterval(interval);
    };
  }, [fetchTrials, user]);

  // Open view modal and pre-fill confirm fields
  const openView = (t) => {
    setViewing(t);
    setConfirmDate(t.confirmedDate ? new Date(t.confirmedDate).toISOString().split("T")[0] : "");
    setConfirmTime(t.confirmedTime || "");
  };

  const handleStatusChange = async (trialId, newStatus) => {
    const id = String(trialId);
    try {
      setUpdatingId(id);
      await trialService.updateTrial(id, { status: newStatus });
      toast.success(`Status updated to "${newStatus}"`);
      setTrials((prev) =>
        prev.map((t) => (String(t._id) === id ? { ...t, status: newStatus } : t))
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmSave = async () => {
    if (!viewing) return;
    const id = String(viewing._id);
    try {
      setUpdatingId(id);
      await trialService.updateTrial(id, {
        status: "Confirmed",
        confirmedDate: confirmDate,
        confirmedTime: confirmTime,
      });
      toast.success("Trial confirmed successfully");
      setViewing(null);
      fetchTrials();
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
      await trialService.deleteTrial(String(deleteTarget._id));
      toast.success("Trial deleted");
      setDeleteTarget(null);
      fetchTrials();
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
    total: trials.length,
    pending: trials.filter((t) => t.status === "Pending").length,
    confirmed: trials.filter((t) => t.status === "Confirmed").length,
    completed: trials.filter((t) => t.status === "Completed").length,
  };

  const summaryCards = [
    { label: "Total Trials", value: counts.total, color: "bg-[#F8F6F2] text-[#29221F]" },
    { label: "Pending", value: counts.pending, color: "bg-amber-50 text-amber-700" },
    { label: "Confirmed", value: counts.confirmed, color: "bg-blue-50 text-blue-700" },
    { label: "Completed", value: counts.completed, color: "bg-green-50 text-green-700" },
  ];

  return (
    <DashboardLayout defaultTab="trials">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#29221F]">Trial Scheduling</h1>
            <p className="mt-1 text-sm text-[#898078]">Manage all customer fitting trial requests.</p>
          </div>
          <button
            type="button"
            onClick={() => fetchTrials({ manual: true })}
            disabled={refreshing}
            className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl border border-[#EAE5DE] bg-white px-4 py-2.5 text-sm font-medium text-[#29221F] hover:bg-[#F8F6F2] transition-colors disabled:opacity-60"
          >
            <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
            <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {summaryCards.map((c) => (
            <div key={c.label} className={`rounded-2xl border border-[#EAE5DE] p-4 text-center ${c.color}`}>
              <p className="text-2xl font-bold">{c.value}</p>
              <p className="mt-0.5 text-xs font-medium">{c.label}</p>
            </div>
          ))}
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#B89A68] border-t-transparent" />
          </div>
        ) : trials.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE5DE] bg-white p-16 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F6F2]">
              <ClipboardList size={28} className="text-[#B89A68]" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#29221F]">No Trial Requests Yet</h3>
            <p className="mt-2 text-sm text-[#898078]">Customer trial requests will appear here.</p>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#EAE5DE] bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#EAE5DE] bg-[#F8F6F2]">
                    {["ID", "Customer", "Garment", "Booking", "Req. Date", "Req. Time", "Conf. Date", "Conf. Time", "Status", "Actions"].map((h) => (
                      <th key={h} className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-[#898078] whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE5DE]">
                  {trials.map((t) => (
                    <tr key={t._id} className="hover:bg-[#F8F6F2]/60 transition-colors">
                      <td className="px-4 py-4 font-mono text-xs text-[#898078]">#{shortId(t._id)}</td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-[#29221F]">{t.customerId?.name || "—"}</p>
                        <p className="text-xs text-[#898078]">{t.customerId?.email || ""}</p>
                      </td>
                      <td className="px-4 py-4 font-medium text-[#29221F]">{t.bookingId?.garmentType || "—"}</td>
                      <td className="px-4 py-4 font-mono text-xs text-[#898078]">#{shortId(t.bookingId?._id || t.bookingId)}</td>
                      <td className="px-4 py-4 text-[#898078] whitespace-nowrap">{formatDate(t.requestedDate)}</td>
                      <td className="px-4 py-4 text-[#898078] whitespace-nowrap">{t.requestedTime || "—"}</td>
                      <td className="px-4 py-4 text-[#898078] whitespace-nowrap">{t.confirmedDate ? formatDate(t.confirmedDate) : "—"}</td>
                      <td className="px-4 py-4 text-[#898078] whitespace-nowrap">{t.confirmedTime || "—"}</td>
                      <td className="px-4 py-4">
                        <div className="relative">
                          <select
                            value={t.status}
                            onChange={(e) => handleStatusChange(String(t._id), e.target.value)}
                            disabled={updatingId === String(t._id)}
                            className={`appearance-none rounded-lg border px-3 py-1.5 pr-7 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#B89A68]/30 disabled:opacity-60 cursor-pointer border-transparent ${STATUS_COLORS[t.status] || "bg-slate-100 text-slate-600"}`}
                          >
                            {STATUSES.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                          <ChevronDown size={12} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 opacity-60" />
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openView(t)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE5DE] px-3 py-1.5 text-xs font-medium text-[#29221F] hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors"
                          >
                            <Eye size={13} />
                            View
                          </button>
                          <button
                            onClick={() => setDeleteTarget(t)}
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

      {/* View / Confirm Modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EAE5DE] bg-white px-6 py-4">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#29221F]">Trial Details</h2>
                <p className="text-xs text-[#898078] mt-0.5">#{shortId(viewing._id)}</p>
              </div>
              <button onClick={() => setViewing(null)} className="rounded-lg p-2 text-[#898078] hover:bg-[#F8F6F2] transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <DetailItem label="Customer" value={viewing.customerId?.name || "—"} />
                <DetailItem label="Garment" value={viewing.bookingId?.garmentType || "—"} />
                <DetailItem label="Booking ID" value={`#${shortId(viewing.bookingId?._id || viewing.bookingId)}`} />
                <DetailItem
                  label="Status"
                  value={
                    <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${STATUS_COLORS[viewing.status] || "bg-slate-100 text-slate-600"}`}>
                      {viewing.status}
                    </span>
                  }
                />
                <DetailItem label="Requested Date" value={formatDate(viewing.requestedDate)} />
                <DetailItem label="Requested Time" value={viewing.requestedTime || "—"} />
              </div>

              {viewing.instructions && (
                <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-4">
                  <p className="text-xs font-semibold text-[#898078] mb-1">Customer Instructions</p>
                  <p className="text-sm text-[#29221F]">{viewing.instructions}</p>
                </div>
              )}

              {/* Confirm date/time section */}
              <div className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-4 space-y-3">
                <p className="text-xs font-semibold text-[#898078]">Confirm Trial Date & Time</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#898078] mb-1">Confirmed Date</label>
                    <input
                      type="date"
                      value={confirmDate}
                      onChange={(e) => setConfirmDate(e.target.value)}
                      className="w-full rounded-xl border border-[#EAE5DE] bg-white px-3 py-2 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#898078] mb-1">Confirmed Time</label>
                    <div className="relative">
                      <select
                        value={confirmTime}
                        onChange={(e) => setConfirmTime(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-[#EAE5DE] bg-white px-3 py-2 pr-8 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
                      >
                        <option value="">Select time</option>
                        {TIME_SLOTS.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#898078]" />
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleConfirmSave}
                  disabled={!confirmDate || !confirmTime || updatingId === String(viewing._id)}
                  className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {updatingId === String(viewing._id) ? "Saving..." : "Confirm Trial"}
                </button>
              </div>

              {/* Quick status change */}
              <div>
                <p className="text-xs font-semibold text-[#898078] mb-1">Update Status</p>
                <div className="relative">
                  <select
                    value={viewing.status}
                    onChange={async (e) => {
                      await handleStatusChange(String(viewing._id), e.target.value);
                      setViewing((prev) => prev ? { ...prev, status: e.target.value } : null);
                    }}
                    disabled={updatingId === String(viewing._id)}
                    className="w-full appearance-none rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 pr-10 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20 disabled:opacity-60"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#898078]" />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button onClick={() => setViewing(null)} className="rounded-xl border border-[#EAE5DE] px-5 py-2.5 text-sm font-semibold text-[#898078] hover:bg-[#F8F6F2] transition-colors">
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
            <h3 className="font-serif text-lg font-bold text-[#29221F]">Delete Trial?</h3>
            <p className="mt-2 text-sm text-[#898078]">
              Trial <strong>#{shortId(deleteTarget._id)}</strong> (
              {deleteTarget.bookingId?.garmentType}) will be permanently deleted.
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
