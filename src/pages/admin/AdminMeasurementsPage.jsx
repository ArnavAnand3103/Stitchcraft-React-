"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Ruler,
  Users,
  Clock,
  Plus,
  Search,
  Filter,
  RotateCcw,
  AlertTriangle,
  ShieldAlert,
} from "lucide-react";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/layout/DashboardLayout";
import MeasurementTable from "@/components/measurements/MeasurementTable";
import MeasurementForm from "@/components/measurements/MeasurementForm";
import MeasurementDetails from "@/components/measurements/MeasurementDetails";
import measurementService from "@/services/measurementService";
import { getErrorMessage } from "@/services/api";
import { useAuth } from "@/components/providers/AuthProvider";

const GARMENT_FILTER_OPTIONS = [
  "All",
  "Shirt",
  "T-Shirt",
  "Trouser",
  "Jeans",
  "Kurta",
  "Suit",
  "Blouse",
  "Dress",
  "Other",
];

export default function BodyMeasurementsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [measurements, setMeasurements] = useState([]);
  const [stats, setStats] = useState({
    totalMeasurements: 0,
    totalCustomersMeasured: 0,
    recentMeasurements: 0,
  });
  const [search, setSearch] = useState("");
  const [garmentFilter, setGarmentFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [viewingRecord, setViewingRecord] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);


  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      setStatsLoading(true);
      const data = await measurementService.getStats();
      setStats(data);
    } catch (err) {
      console.error("Failed to fetch measurement stats:", err);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Fetch measurements with query and filter
  const fetchMeasurements = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (garmentFilter && garmentFilter !== "All") params.garmentType = garmentFilter;

      const data = await measurementService.getMeasurements(params);
      setMeasurements(data.measurements || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, garmentFilter]);

  useEffect(() => {
    if (user?.role === "admin") {
      fetchStats();
      fetchMeasurements();

      // Auto-refresh when tab gains focus
      const onFocus = () => {
        fetchStats();
        fetchMeasurements();
      };
      window.addEventListener("focus", onFocus);

      return () => {
        window.removeEventListener("focus", onFocus);
      };
    }
  }, [fetchStats, fetchMeasurements, user]);

  const handleSaved = () => {
    fetchMeasurements();
    fetchStats();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      const res = await measurementService.deleteMeasurement(deleteTarget._id);
      toast.success(res.message || "Measurement record deleted successfully");
      setDeleteTarget(null);
      fetchMeasurements();
      fetchStats();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  if (authLoading || (user && user.role !== "admin")) {
    return null;
  }

  return (
    <DashboardLayout defaultTab="measurements">
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
              Body Measurements
            </h1>
            <p className="mt-1 text-sm text-muted">
              Manage custom fitting profiles and dimensions (cm) across garments.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingRecord(null);
              setIsFormOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition-all hover:bg-blue-700 hover:shadow-lg active:scale-[0.99]"
          >
            <Plus size={18} />
            <span>Record Measurements</span>
          </button>
        </div>

        {/* Stats Row */}
        <div className="grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-soft transition-all hover:border-champagne">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Total Measurement Records
              </span>
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-champagne/15 text-espresso">
                <Ruler size={20} className="text-champagne" />
              </div>
            </div>
            <p className="mt-3 font-serif text-3xl font-bold text-espresso">
              {statsLoading ? "—" : stats.totalMeasurements}
            </p>
            <p className="mt-1 text-xs text-muted">Profiles across all garments</p>
          </div>

          <div className="rounded-2xl border border-line bg-white p-6 shadow-soft transition-all hover:border-champagne">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Customers Measured
              </span>
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                <Users size={20} />
              </div>
            </div>
            <p className="mt-3 font-serif text-3xl font-bold text-espresso">
              {statsLoading ? "—" : stats.totalCustomersMeasured}
            </p>
            <p className="mt-1 text-xs text-muted">Unique patrons with fitting profiles</p>
          </div>

          <div className="rounded-2xl border border-line bg-white p-6 shadow-soft transition-all hover:border-champagne">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Recent Measurements
              </span>
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
                <Clock size={20} />
              </div>
            </div>
            <p className="mt-3 font-serif text-3xl font-bold text-espresso">
              {statsLoading ? "—" : stats.recentMeasurements}
            </p>
            <p className="mt-1 text-xs text-muted">Recorded in the last 30 days</p>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="text"
              placeholder="Search by customer name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-line bg-white py-2.5 pl-10 pr-4 text-sm text-espresso outline-none transition-all placeholder:text-muted focus:border-champagne focus:shadow-soft"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-1.5 text-xs">
              <Filter size={14} className="text-muted" />
              <span className="font-semibold text-muted uppercase tracking-wider">Garment:</span>
              <select
                value={garmentFilter}
                onChange={(e) => setGarmentFilter(e.target.value)}
                className="bg-transparent font-medium text-espresso outline-none cursor-pointer"
              >
                {GARMENT_FILTER_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                fetchMeasurements();
                fetchStats();
              }}
              title="Refresh measurements"
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3.5 py-2.5 text-xs font-medium text-espresso hover:bg-ivory transition-colors"
            >
              <RotateCcw size={14} className="text-muted" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Measurements Table */}
        <MeasurementTable
          measurements={measurements}
          loading={loading}
          onView={(m) => setViewingRecord(m)}
          onEdit={(m) => {
            setEditingRecord(m);
            setIsFormOpen(true);
          }}
          onDelete={(m) => setDeleteTarget(m)}
        />
      </div>

      {/* Add / Edit Form Modal */}
      <MeasurementForm
        isOpen={isFormOpen}
        initialData={editingRecord}
        onClose={() => {
          setIsFormOpen(false);
          setEditingRecord(null);
        }}
        onSuccess={handleSaved}
      />

      {/* View Details Modal */}
      <MeasurementDetails
        isOpen={Boolean(viewingRecord)}
        measurement={viewingRecord}
        onClose={() => setViewingRecord(null)}
      />

      {/* Delete Confirmation Modal */}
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
                  Delete Measurement Profile
                </h3>
                <p className="text-xs text-muted">This action cannot be undone.</p>
              </div>
            </div>

            <p className="mt-4 text-sm text-espresso">
              Are you sure you want to permanently delete the{" "}
              <span className="font-semibold">{deleteTarget.garmentType}</span> measurements for{" "}
              <span className="font-semibold">
                {deleteTarget.customerId?.name || "this customer"}
              </span>
              ?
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
                  <span>Delete Profile</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
