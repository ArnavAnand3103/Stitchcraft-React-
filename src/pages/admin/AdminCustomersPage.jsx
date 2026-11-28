"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Users,
  UserCheck,
  UserPlus,
  Plus,
  Search,
  AlertTriangle,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/layout/DashboardLayout";
import CustomerTable from "@/components/customers/CustomerTable";
import AddCustomer from "@/components/customers/AddCustomer";
import EditCustomer from "@/components/customers/EditCustomer";
import ViewCustomer from "@/components/customers/ViewCustomer";
import customerService from "@/services/customerService";
import { getErrorMessage } from "@/services/api";
import { useAuth } from "@/components/providers/AuthProvider";

export default function CustomerManagementPage() {
  const { user } = useAuth();

  const [customers, setCustomers] = useState([]);
  const [stats, setStats] = useState({
    totalCustomers: 0,
    activeCustomers: 0,
    newCustomers: 0,
  });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [viewCustomer, setViewCustomer] = useState(null);
  const [editCustomer, setEditCustomer] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch statistics
  const fetchStats = useCallback(async () => {
    try {
      setStatsLoading(true);
      const data = await customerService.getStats();
      setStats(data);
    } catch (err) {
      console.error("Failed to load customer stats:", err);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Fetch customers with search
  const fetchCustomers = useCallback(async (query = "") => {
    try {
      setLoading(true);
      const data = await customerService.getCustomers(query);
      setCustomers(data.customers || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "admin") {
      fetchStats();
      fetchCustomers(search);

      const onFocus = () => {
        fetchStats();
        fetchCustomers(search);
      };
      window.addEventListener("focus", onFocus);

      return () => {
        window.removeEventListener("focus", onFocus);
      };
    }
  }, [fetchStats, fetchCustomers, user, search]);

  const handleCustomerAdded = () => {
    fetchCustomers(search);
    fetchStats();
  };

  const handleCustomerUpdated = () => {
    fetchCustomers(search);
    fetchStats();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      const res = await customerService.deleteCustomer(deleteTarget._id);
      toast.success(res.message || "Customer deleted successfully");
      setDeleteTarget(null);
      fetchCustomers(search);
      fetchStats();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  if (user && user.role !== "admin") {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="bg-white rounded-2xl shadow-soft p-10 max-w-md text-center">
            <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShieldAlert className="w-8 h-8 text-amber-500" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-espresso mb-3">
              Administrator Access Required
            </h2>
            <p className="text-muted text-sm leading-relaxed">
              Customer management is restricted to authorized Atelier Administrators.
              Please sign in with an administrator account to manage the customer directory.
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout defaultTab="customers">
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
              Customer Management
            </h1>
            <p className="mt-1 text-sm text-muted">
              Manage all your customers in one place.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition-all hover:bg-blue-700 hover:shadow-lg active:scale-[0.99]"
          >
            <Plus size={18} />
            <span>Add Customer</span>
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-soft transition-all hover:border-champagne">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Total Customers
              </span>
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-champagne/15 text-espresso">
                <Users size={20} className="text-champagne" />
              </div>
            </div>
            <p className="mt-3 font-serif text-3xl font-bold text-espresso">
              {statsLoading ? "—" : stats.totalCustomers}
            </p>
            <p className="mt-1 text-xs text-muted">Registered in atelier database</p>
          </div>

          <div className="rounded-2xl border border-line bg-white p-6 shadow-soft transition-all hover:border-champagne">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Active Customers
              </span>
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                <UserCheck size={20} />
              </div>
            </div>
            <p className="mt-3 font-serif text-3xl font-bold text-espresso">
              {statsLoading ? "—" : stats.activeCustomers}
            </p>
            <p className="mt-1 text-xs text-muted">In active standing</p>
          </div>

          <div className="rounded-2xl border border-line bg-white p-6 shadow-soft transition-all hover:border-champagne">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                New Customers
              </span>
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
                <UserPlus size={20} />
              </div>
            </div>
            <p className="mt-3 font-serif text-3xl font-bold text-espresso">
              {statsLoading ? "—" : stats.newCustomers}
            </p>
            <p className="mt-1 text-xs text-muted">Added in the last 30 days</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="text"
              placeholder="Search customers by name, email, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-line bg-white py-2.5 pl-10 pr-4 text-sm text-espresso outline-none transition-all placeholder:text-muted focus:border-champagne focus:shadow-soft"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              fetchCustomers(search);
              fetchStats();
            }}
            title="Refresh list"
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3.5 py-2.5 text-xs font-medium text-espresso hover:bg-ivory transition-colors self-start sm:self-auto"
          >
            <RotateCcw size={14} className="text-muted" />
            <span>Refresh</span>
          </button>
        </div>

        <CustomerTable
          customers={customers}
          loading={loading}
          onView={(cust) => setViewCustomer(cust)}
          onEdit={(cust) => setEditCustomer(cust)}
          onDelete={(cust) => setDeleteTarget(cust)}
        />
      </div>

      <AddCustomer
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onCustomerAdded={handleCustomerAdded}
      />

      <EditCustomer
        customer={editCustomer}
        isOpen={Boolean(editCustomer)}
        onClose={() => setEditCustomer(null)}
        onCustomerUpdated={handleCustomerUpdated}
      />

      <ViewCustomer
        customer={viewCustomer}
        isOpen={Boolean(viewCustomer)}
        onClose={() => setViewCustomer(null)}
      />

      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-espresso/40 backdrop-blur-sm transition-opacity"
            onClick={() => !isDeleting && setDeleteTarget(null)}
          />
          <div className="relative w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-2xl z-10">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-600">
                <AlertTriangle size={22} />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-espresso">
                  Delete Customer
                </h3>
                <p className="text-xs text-muted">This action cannot be undone.</p>
              </div>
            </div>

            <p className="mt-4 text-sm text-espresso">
              Are you sure you want to permanently delete{" "}
              <span className="font-semibold">{deleteTarget.name}</span> (
              {deleteTarget.email}) from the database?
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className="rounded-xl border border-line px-4 py-2 text-sm font-medium text-espresso hover:bg-ivory transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 transition-colors disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Customer</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
