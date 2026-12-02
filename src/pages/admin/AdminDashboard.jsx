"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Users,
  Scissors,
  Clock,
  CheckCircle2,
  UserCheck,
  CalendarCheck,
  Eye,
  XCircle,
  RefreshCw,
  ShieldCheck,
  X,
  AlertTriangle,
  ArrowRight,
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

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalTailors: 0,
    pendingApprovals: 0,
    approvedTailors: 0,
    totalCustomers: 0,
    totalBookings: 0,
  });
  const [pendingTailors, setPendingTailors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTailor, setSelectedTailor] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null); // { tailor, action: 'approved' | 'rejected' }
  const [submitting, setSubmitting] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const data = await adminService.getDashboard();
      if (data.stats) setStats(data.stats);
      setPendingTailors(data.pendingTailors || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "admin") {
      fetchDashboard();
    }
  }, [fetchDashboard, user]);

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
      if (selectedTailor && selectedTailor._id === confirmAction.tailor._id) {
        setSelectedTailor(null);
      }
      await fetchDashboard();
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

  const statCards = [
    {
      label: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      bg: "bg-champagne/15",
      color: "text-champagne",
    },
    {
      label: "Total Tailors",
      value: stats.totalTailors,
      icon: Scissors,
      bg: "bg-blue-50",
      color: "text-blue-600",
    },
    {
      label: "Pending Tailor Approvals",
      value: stats.pendingApprovals,
      icon: Clock,
      bg: "bg-amber-50",
      color: "text-amber-600",
    },
    {
      label: "Approved Tailors",
      value: stats.approvedTailors,
      icon: CheckCircle2,
      bg: "bg-emerald-50",
      color: "text-emerald-600",
    },
    {
      label: "Total Customers",
      value: stats.totalCustomers,
      icon: UserCheck,
      bg: "bg-purple-50",
      color: "text-purple-600",
    },
    {
      label: "Total Bookings",
      value: stats.totalBookings,
      icon: CalendarCheck,
      bg: "bg-ivory",
      color: "text-espresso",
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
              <span>Platform Administration</span>
            </div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
              Admin Dashboard
            </h1>
            <p className="mt-1 text-sm text-muted">
              Platform-wide overview, tailor approvals, and atelier workspace monitoring.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchDashboard}
            disabled={loading}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-espresso shadow-soft transition-colors hover:border-champagne disabled:opacity-60"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>

        {/* 6 Statistics Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                  <p className="mt-0.5 font-serif text-2xl font-bold text-espresso">
                    {loading ? "—" : card.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pending Tailor Approvals Section */}
        <div className="rounded-2xl border border-line bg-white shadow-soft overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-line px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <h2 className="font-serif text-xl font-bold text-espresso">
                Pending Tailor Approvals
              </h2>
              <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                {stats.pendingApprovals} pending
              </span>
            </div>
            <Link
              href="/admin/approvals"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-champagne hover:underline"
            >
              <span>Open Full Approvals Queue</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="grid place-items-center py-14">
              <LoadingSpinner size="lg" />
            </div>
          ) : pendingTailors.length === 0 ? (
            <div className="py-12 text-center px-6">
              <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-ivory text-emerald-600">
                <CheckCircle2 size={22} />
              </div>
              <p className="font-serif text-lg font-semibold text-espresso">
                All Caught Up
              </p>
              <p className="mt-1 text-sm text-muted">
                There are no tailor registrations awaiting approval right now.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-ivory/70 text-xs font-semibold uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-6 py-3.5">Tailor Name</th>
                    <th className="px-6 py-3.5">Email</th>
                    <th className="px-6 py-3.5">Phone Number</th>
                    <th className="px-6 py-3.5">Registration Date</th>
                    <th className="px-6 py-3.5">Approval Status</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {pendingTailors.map((t) => (
                    <tr key={t._id} className="hover:bg-ivory/40 transition-colors">
                      <td className="px-6 py-4 font-semibold text-espresso">{t.name}</td>
                      <td className="px-6 py-4 text-muted">{t.email}</td>
                      <td className="px-6 py-4 text-muted">{t.phone || "—"}</td>
                      <td className="px-6 py-4 text-muted text-xs">{formatDate(t.createdAt)}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                            STATUS_BADGE[t.approvalStatus] || ""
                          }`}
                        >
                          {t.approvalStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedTailor(t)}
                            className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-espresso hover:border-champagne transition-colors"
                          >
                            <Eye size={13} />
                            <span>View Details</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmAction({ tailor: t, action: "approved" })}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                          >
                            <CheckCircle2 size={13} />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmAction({ tailor: t, action: "rejected" })}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors"
                          >
                            <XCircle size={13} />
                            <span>Reject</span>
                          </button>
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
              <h3 className="font-serif text-xl font-bold text-espresso">Tailor Details</h3>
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
                <span className="text-muted">Phone Number</span>
                <span className="font-medium text-espresso">{selectedTailor.phone || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Registration Date</span>
                <span className="font-medium text-espresso">
                  {formatDate(selectedTailor.createdAt)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted">Approval Status</span>
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    STATUS_BADGE[selectedTailor.approvalStatus] || ""
                  }`}
                >
                  {selectedTailor.approvalStatus}
                </span>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setConfirmAction({ tailor: selectedTailor, action: "rejected" })}
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction({ tailor: selectedTailor, action: "approved" })}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Approve Tailor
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
                <p className="text-xs text-muted">Confirm account status update</p>
              </div>
            </div>
            <p className="text-sm text-muted">
              Are you sure you want to{" "}
              <span className="font-semibold text-espresso">
                {confirmAction.action === "approved" ? "approve" : "reject"}
              </span>{" "}
              <span className="font-semibold text-espresso">{confirmAction.tailor.name}</span> (
              {confirmAction.tailor.email})?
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
