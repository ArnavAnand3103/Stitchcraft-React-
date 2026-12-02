"use client";

import { useState, useEffect, useCallback } from "react";
import { Users, Search, Eye, RefreshCw, X } from "lucide-react";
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

export default function UserManagement() {
  const { user, loading: authLoading } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await adminService.getUsers();
      setUsers(data.users || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "admin") {
      fetchUsers();
    }
  }, [fetchUsers, user]);

  if (authLoading || !user || user.role !== "admin") {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F8F6F2]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const q = search.trim().toLowerCase();
  const filtered = users.filter(
    (u) =>
      !q ||
      (u.name || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q)
  );

  return (
    <DashboardLayout defaultTab="users">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
              User Management
            </h1>
            <p className="mt-1 text-sm text-muted">
              Directory of all registered customer accounts across the platform.
            </p>
          </div>
          <button
            type="button"
            onClick={fetchUsers}
            disabled={loading}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-espresso shadow-soft hover:border-champagne disabled:opacity-60"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Search */}
        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs font-semibold text-muted">
            Showing <span className="text-espresso">{filtered.length}</span> registered customer
            {filtered.length !== 1 ? "s" : ""}
          </div>
          <div className="relative w-full sm:w-80">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer by name or email..."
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
                <Users size={22} />
              </div>
              <h3 className="font-serif text-lg font-bold text-espresso">No Customers Found</h3>
              <p className="mt-1 text-sm text-muted">
                No registered customer accounts match your search.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-ivory/70 text-xs font-semibold uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-6 py-3.5">Customer Name</th>
                    <th className="px-6 py-3.5">Email</th>
                    <th className="px-6 py-3.5">Phone</th>
                    <th className="px-6 py-3.5">Registration Date</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((u) => (
                    <tr key={u._id} className="hover:bg-ivory/40 transition-colors">
                      <td className="px-6 py-4 font-semibold text-espresso">{u.name}</td>
                      <td className="px-6 py-4 text-muted">{u.email}</td>
                      <td className="px-6 py-4 text-muted">{u.phone || "—"}</td>
                      <td className="px-6 py-4 text-xs text-muted">{formatDate(u.createdAt)}</td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedUser(u)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-espresso hover:border-champagne"
                        >
                          <Eye size={13} />
                          <span>View Details</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Customer Details Modal (never shows password) */}
      {selectedUser && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="font-serif text-xl font-bold text-espresso">Customer Details</h3>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-lg p-1 text-muted hover:bg-ivory hover:text-espresso"
              >
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Customer Name</span>
                <span className="font-semibold text-espresso">{selectedUser.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Email</span>
                <span className="font-medium text-espresso">{selectedUser.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Phone</span>
                <span className="font-medium text-espresso">{selectedUser.phone || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Address</span>
                <span className="font-medium text-espresso">{selectedUser.address || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Registration Date</span>
                <span className="font-medium text-espresso">
                  {formatDate(selectedUser.createdAt)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Account Status</span>
                <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-emerald-700">
                  {selectedUser.approvalStatus || "approved"}
                </span>
              </div>
            </div>
            <div className="flex justify-end border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-xl border border-line px-4 py-2 text-xs font-semibold text-espresso hover:bg-ivory"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
