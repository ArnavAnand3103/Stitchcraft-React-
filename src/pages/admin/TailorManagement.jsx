"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Scissors,
  Search,
  Eye,
  CheckCircle2,
  XCircle,
  ExternalLink,
  RefreshCw,
  AlertTriangle,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { useAuth } from "@/components/providers/AuthProvider";
import adminService from "@/services/adminService";
import { getErrorMessage } from "@/services/api";

function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const STATUS_BADGE = {
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  approved: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  rejected: "bg-red-50 text-red-700 border border-red-200",
};

const STATUS_LABELS = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

export default function TailorManagement() {
  const { user, loading: authLoading } = useAuth();
  const [tailors, setTailors] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedTailor, setSelectedTailor] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchTailors = useCallback(async () => {
    try {
      setLoading(true);
      const data = await adminService.getTailors();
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

  const handleConfirmApproval = async () => {
    if (!confirmAction) return;
    try {
      setSubmitting(true);
      const res = await adminService.updateTailorApproval(
        confirmAction.tailor._id,
        confirmAction.action
      );
      toast.success(res.message || `Tailor ${confirmAction.action}`);
      setConfirmAction(null);
      if (selectedTailor?._id === confirmAction.tailor._id) {
        setSelectedTailor((prev) =>
          prev ? { ...prev, approvalStatus: confirmAction.action } : null
        );
      }
      await fetchTailors();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || !user || user.role !== "admin") {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F8F6F2]">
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
      (t.email || "").toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  return (
    <DashboardLayout defaultTab="tailors">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
              Tailor Management
            </h1>
            <p className="mt-1 text-sm text-muted">
              Manage all registered tailors, update approval statuses, and inspect individual tailor workspaces.
            </p>
          </div>
          <button
            type="button"
            onClick={fetchTailors}
            disabled={loading}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-espresso shadow-soft hover:border-champagne disabled:opacity-60"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {[
              { key: "all", label: `All (${stats.total})` },
              { key: "pending", label: `Pending (${stats.pending})` },
              { key: "approved", label: `Approved (${stats.approved})` },
              { key: "rejected", label: `Rejected (${stats.rejected})` },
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
              placeholder="Search tailor name or email..."
              className="w-full rounded-xl border border-line bg-ivory py-2.5 pl-10 pr-4 text-sm text-espresso placeholder:text-muted/60 focus:border-champagne focus:outline-none"
            />
          </div>
        </div>

        {/* Tailors Table */}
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
              <h3 className="font-serif text-lg font-bold text-espresso">No Tailors Found</h3>
              <p className="mt-1 text-sm text-muted">
                No tailor accounts match your current search or filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-ivory/70 text-xs font-semibold uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-5 py-3.5">Tailor Name</th>
                    <th className="px-5 py-3.5">Email</th>
                    <th className="px-5 py-3.5">Phone</th>
                    <th className="px-5 py-3.5">Registration Date</th>
                    <th className="px-5 py-3.5">Approval Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((t) => (
                    <tr key={t._id} className="hover:bg-ivory/40 transition-colors">
                      <td className="px-5 py-4 font-semibold text-espresso">{t.name}</td>
                      <td className="px-5 py-4 text-muted">{t.email}</td>
                      <td className="px-5 py-4 text-muted">{t.phone || "—"}</td>
                      <td className="px-5 py-4 text-xs text-muted">{formatDate(t.createdAt)}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            STATUS_BADGE[t.approvalStatus] || "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {STATUS_LABELS[t.approvalStatus] || t.approvalStatus}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedTailor(t)}
                            className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-espresso hover:border-champagne"
                          >
                            <Eye size={13} />
                            <span>View Details</span>
                          </button>
                          {t.approvalStatus !== "approved" && (
                            <button
                              type="button"
                              onClick={() => setConfirmAction({ tailor: t, action: "approved" })}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              <CheckCircle2 size={13} />
                              <span>Approve</span>
                            </button>
                          )}
                          {t.approvalStatus !== "rejected" && (
                            <button
                              type="button"
                              onClick={() => setConfirmAction({ tailor: t, action: "rejected" })}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                            >
                              <XCircle size={13} />
                              <span>Reject</span>
                            </button>
                          )}
                          <Link
                            href={`/admin/tailors/${t._id}/workspace`}
                            className="inline-flex items-center gap-1 rounded-lg bg-champagne px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-champagne/90"
                          >
                            <ExternalLink size={13} />
                            <span>View Workspace</span>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* View Details Modal */}
      {selectedTailor && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="font-serif text-xl font-bold text-espresso">Tailor Profile Details</h3>
              <button
                type="button"
                onClick={() => setSelectedTailor(null)}
                className="rounded-lg p-1 text-muted hover:bg-ivory hover:text-espresso"
              >
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Tailor Name</span>
                <span className="font-semibold text-espresso">{selectedTailor.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Email</span>
                <span className="font-medium text-espresso">{selectedTailor.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Phone</span>
                <span className="font-medium text-espresso">{selectedTailor.phone || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Address</span>
                <span className="font-medium text-espresso">{selectedTailor.address || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Registered On</span>
                <span className="font-medium text-espresso">
                  {formatDate(selectedTailor.createdAt)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted">Approval Status</span>
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                    STATUS_BADGE[selectedTailor.approvalStatus] || ""
                  }`}
                >
                  {STATUS_LABELS[selectedTailor.approvalStatus] || selectedTailor.approvalStatus}
                </span>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-line pt-4">
              <Link
                href={`/admin/tailors/${selectedTailor._id}/workspace`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-champagne px-4 py-2 text-xs font-semibold text-white hover:bg-champagne/90"
              >
                <ExternalLink size={13} />
                <span>View Workspace</span>
              </Link>
              <button
                type="button"
                onClick={() => setSelectedTailor(null)}
                className="rounded-xl border border-line px-4 py-2 text-xs font-semibold text-espresso hover:bg-ivory"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmAction && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${
                  confirmAction.action === "approved"
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-red-50 text-red-600"
                }`}
              >
                <AlertTriangle size={20} />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-espresso">
                  {confirmAction.action === "approved"
                    ? "Approve Tailor Account"
                    : "Reject Tailor Account"}
                </h3>
                <p className="text-xs text-muted">Confirm status change</p>
              </div>
            </div>
            <p className="text-sm text-muted">
              Are you sure you want to{" "}
              <span className="font-semibold text-espresso">
                {confirmAction.action === "approved" ? "approve" : "reject"}
              </span>{" "}
              <span className="font-semibold text-espresso">{confirmAction.tailor.name}</span>?
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmAction(null)}
                className="rounded-xl border border-line px-4 py-2 text-xs font-semibold text-espresso hover:bg-ivory"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmApproval}
                className={`rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-60 ${
                  confirmAction.action === "approved"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {submitting
                  ? "Updating..."
                  : confirmAction.action === "approved"
                  ? "Confirm Approve"
                  : "Confirm Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
