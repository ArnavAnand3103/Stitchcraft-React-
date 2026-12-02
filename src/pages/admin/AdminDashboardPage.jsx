"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  ShieldCheck,
  Trash2,
  RotateCcw,
  Scissors,
  AlertTriangle,
} from "lucide-react";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { useAuth } from "@/components/providers/AuthProvider";
import tailorService from "@/services/tailorService";
import { getErrorMessage } from "@/services/api";

const STATUS_BADGES = {
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  approved: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  rejected: "bg-red-50 text-red-700 border border-red-200",
};

function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [tailors, setTailors] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchTailors = useCallback(async () => {
    try {
      setLoading(true);
      const data = await tailorService.getTailors();
      setTailors(data.tailors || []);
      setStats(data.stats || { total: 0, pending: 0, approved: 0, rejected: 0 });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "admin") {
      fetchTailors();
    }
  }, [fetchTailors, user]);

  const handleStatusUpdate = async (id, approvalStatus) => {
    try {
      setUpdatingId(id);
      const res = await tailorService.updateStatus(id, approvalStatus);
      toast.success(res.message || `Tailor ${approvalStatus}`);
      await fetchTailors();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      const res = await tailorService.deleteTailor(deleteTarget._id);
      toast.success(res.message || "Tailor account removed");
      setDeleteTarget(null);
      await fetchTailors();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  if (authLoading || !user || user.role !== "admin") {
    return (
      <div className="grid min-h-screen place-items-center bg-ivory">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const filtered = tailors.filter((t) => {
    const matchStatus = statusFilter === "all" || t.approvalStatus === statusFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      (t.name || "").toLowerCase().includes(q) ||
      (t.email || "").toLowerCase().includes(q) ||
      (t.phone || "").toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const statCards = [
    {
      label: "Total Tailors",
      value: stats.total,
      icon: Users,
      bg: "bg-champagne/15",
      color: "text-champagne",
    },
    {
      label: "Pending Approval",
      value: stats.pending,
      icon: Clock,
      bg: "bg-amber-50",
      color: "text-amber-600",
    },
    {
      label: "Approved Tailors",
      value: stats.approved,
      icon: CheckCircle2,
      bg: "bg-emerald-50",
      color: "text-emerald-600",
    },
    {
      label: "Rejected Requests",
      value: stats.rejected,
      icon: XCircle,
      bg: "bg-red-50",
      color: "text-red-600",
    },
  ];

  return (
    <DashboardLayout defaultTab="dashboard">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-champagne/40 bg-champagne/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-espresso mb-2">
              <ShieldCheck size={13} className="text-champagne" />
              <span>Administrator Control</span>
            </div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
              Tailor Account Approvals
            </h1>
            <p className="mt-1 text-sm text-muted">
              Review, approve, or reject tailor registrations. Approved tailors manage atelier orders, bookings, fabrics, measurements, trials, and payments.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchTailors}
            disabled={loading}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-espresso shadow-soft transition-colors hover:border-champagne disabled:opacity-60"
          >
            <RotateCcw size={15} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft"
              >
                <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${card.bg}`}>
                  <Icon size={22} className={card.color} />
                </div>
                <div>
                  <p className="text-xs font-medium text-muted">{card.label}</p>
                  <p className="mt-0.5 font-serif text-2xl font-bold text-espresso">{card.value}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {[
              { key: "all", label: "All" },
              { key: "pending", label: "Pending" },
              { key: "approved", label: "Approved" },
              { key: "rejected", label: "Rejected" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                  statusFilter === tab.key
                    ? "bg-espresso text-white shadow-sm"
                    : "bg-ivory text-muted hover:text-espresso"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tailor name, email, phone..."
              className="w-full rounded-xl border border-line bg-ivory py-2.5 pl-10 pr-4 text-sm text-espresso placeholder:text-muted/60 focus:border-champagne focus:outline-none"
            />
          </div>
        </div>

        {/* Tailor Directory Table */}
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
          {loading ? (
            <div className="grid place-items-center py-16">
              <LoadingSpinner size="lg" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center px-6">
              <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-ivory text-champagne">
                <Scissors size={22} />
              </div>
              <h3 className="font-serif text-lg font-bold text-espresso">No Tailor Accounts Found</h3>
              <p className="mt-1 text-sm text-muted">
                {search || statusFilter !== "all"
                  ? "No tailor applications match your current filter."
                  : "When tailors register on StitchCraft, their applications will appear here for your approval."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-ivory/70 text-xs font-semibold uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-6 py-3.5">Tailor</th>
                    <th className="px-6 py-3.5">Phone</th>
                    <th className="px-6 py-3.5">Registered</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((t) => {
                    const isBusy = updatingId === t._id;
                    return (
                      <tr key={t._id} className="hover:bg-ivory/40 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-espresso">{t.name}</div>
                          <div className="text-xs text-muted">{t.email}</div>
                        </td>
                        <td className="px-6 py-4 text-muted">{t.phone || "—"}</td>
                        <td className="px-6 py-4 text-muted text-xs">{formatDate(t.createdAt)}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                              STATUS_BADGES[t.approvalStatus] || "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {t.approvalStatus}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            {t.approvalStatus !== "approved" && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleStatusUpdate(t._id, "approved")}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                              >
                                <CheckCircle2 size={14} />
                                <span>Approve</span>
                              </button>
                            )}
                            {t.approvalStatus !== "rejected" && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleStatusUpdate(t._id, "rejected")}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50"
                              >
                                <XCircle size={14} />
                                <span>{t.approvalStatus === "approved" ? "Revoke" : "Reject"}</span>
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setDeleteTarget(t)}
                              aria-label={`Delete ${t.name}`}
                              className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-50"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-red-50 text-red-600">
                <AlertTriangle size={20} />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-espresso">Delete Tailor Account</h3>
                <p className="text-xs text-muted">This action cannot be undone.</p>
              </div>
            </div>
            <p className="text-sm text-muted">
              Are you sure you want to permanently remove{" "}
              <span className="font-semibold text-espresso">{deleteTarget.name}</span> ({deleteTarget.email})?
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-line px-4 py-2 text-xs font-semibold text-espresso hover:bg-ivory transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 transition-colors disabled:opacity-60"
              >
                {isDeleting ? "Deleting..." : "Delete Account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
