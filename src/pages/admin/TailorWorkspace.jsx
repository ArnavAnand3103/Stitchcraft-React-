"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  User,
  Users,
  Ruler,
  Layers,
  CalendarCheck,
  CalendarClock,
  PackageCheck,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { useAuth } from "@/components/providers/AuthProvider";
import adminService from "@/services/adminService";
import { getErrorMessage } from "@/services/api";
import { getDisplayFieldsForMeasurement } from "@/utils/garmentMeasurements";
import { getSelectionColors, getColorSwatchHex } from "@/utils/fabricColors";

function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function shortId(id) {
  if (!id) return "—";
  return `#${String(id).slice(-6).toUpperCase()}`;
}

const APPROVAL_BADGE = {
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  approved: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  rejected: "bg-red-50 text-red-700 border border-red-200",
};

function EmptySection({ message }) {
  return (
    <div className="py-12 text-center text-sm text-muted">
      {message}
    </div>
  );
}

export default function TailorWorkspace() {
  const { user, loading: authLoading } = useAuth();
  const { id } = useParams();
  const [activeSection, setActiveSection] = useState("profile");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchWorkspace = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError("");
      const res = await adminService.getTailorWorkspace(id);
      setData(res);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (user?.role === "admin" && id) {
      fetchWorkspace();
    }
  }, [fetchWorkspace, user, id]);

  if (authLoading || !user || user.role !== "admin") {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F8F6F2]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const tailor = data?.tailor;
  const customers = data?.customers || [];
  const measurements = data?.measurements || [];
  const fabricSelections = data?.fabricSelections || [];
  const bookings = data?.bookings || [];
  const trials = data?.trials || [];
  const orders = data?.orders || [];

  const tabs = [
    { id: "profile", label: "Tailor Profile", icon: User },
    { id: "customers", label: `Customers (${customers.length})`, icon: Users },
    { id: "measurements", label: `Body Measurements (${measurements.length})`, icon: Ruler, viewOnly: true },
    { id: "fabrics", label: `Fabric Selection (${fabricSelections.length})`, icon: Layers, viewOnly: true },
    { id: "bookings", label: `Stitch Bookings (${bookings.length})`, icon: CalendarCheck },
    { id: "trials", label: `Trial Scheduling (${trials.length})`, icon: CalendarClock, viewOnly: true },
    { id: "orders", label: `Order Management (${orders.length})`, icon: PackageCheck },
  ];

  const renderMeasurementDetails = (m) => {
    const fields = getDisplayFieldsForMeasurement(m).filter(
      (f) => f.value !== null && f.value !== undefined && f.value !== ""
    );

    if (fields.length === 0) return <span className="text-muted">—</span>;
    return (
      <div className="flex flex-wrap gap-1.5">
        {fields.map(({ key, label, value }) => (
          <span
            key={key}
            className="rounded-md border border-line bg-ivory px-2 py-0.5 text-xs text-espresso"
          >
            {label}: <strong>{value} cm</strong>
          </span>
        ))}
      </div>
    );
  };

  return (
    <DashboardLayout defaultTab="tailors">
      <div className="space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <Link
              href="/admin/tailors"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-champagne hover:underline"
            >
              <ArrowLeft size={14} />
              <span>Back to Tailor Management</span>
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-serif text-3xl font-bold tracking-tight text-espresso">
                {tailor ? `${tailor.name}'s Workspace` : "Tailor Workspace"}
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne/40 bg-champagne/10 px-3 py-1 text-xs font-semibold text-espresso">
                <Eye size={13} className="text-champagne" />
                <span>Admin Monitoring (View Only)</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchWorkspace}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2 text-xs font-semibold text-espresso shadow-soft hover:border-champagne disabled:opacity-60"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Loading / Error */}
        {loading ? (
          <div className="grid place-items-center rounded-2xl border border-line bg-white py-20 shadow-soft">
            <LoadingSpinner size="lg" />
          </div>
        ) : error ? (
          <div className="flex items-center justify-between rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            <div className="flex items-center gap-2">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={fetchWorkspace}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="flex flex-wrap gap-2 rounded-2xl border border-line bg-white p-3 shadow-soft">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeSection === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveSection(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                      isActive
                        ? "bg-espresso text-white shadow-sm"
                        : "bg-ivory text-muted hover:text-espresso"
                    }`}
                  >
                    <Icon size={14} />
                    <span>{tab.label}</span>
                    {tab.viewOnly && (
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] ${
                          isActive ? "bg-white/20 text-white" : "bg-white text-muted border border-line"
                        }`}
                      >
                        View Only
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Tab Content Card */}
            <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
              {/* A. Tailor Profile */}
              {activeSection === "profile" && tailor && (
                <div className="p-6 space-y-6">
                  <div className="flex items-center justify-between border-b border-line pb-4">
                    <h2 className="font-serif text-xl font-bold text-espresso">Tailor Profile</h2>
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                        APPROVAL_BADGE[tailor.approvalStatus] || ""
                      }`}
                    >
                      {tailor.approvalStatus}
                    </span>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="rounded-xl border border-line bg-ivory/60 p-4">
                      <p className="text-xs text-muted">Tailor Name</p>
                      <p className="mt-1 font-semibold text-espresso">{tailor.name}</p>
                    </div>
                    <div className="rounded-xl border border-line bg-ivory/60 p-4">
                      <p className="text-xs text-muted">Email</p>
                      <p className="mt-1 font-medium text-espresso">{tailor.email}</p>
                    </div>
                    <div className="rounded-xl border border-line bg-ivory/60 p-4">
                      <p className="text-xs text-muted">Phone</p>
                      <p className="mt-1 font-medium text-espresso">{tailor.phone || "—"}</p>
                    </div>
                    <div className="rounded-xl border border-line bg-ivory/60 p-4">
                      <p className="text-xs text-muted">Registration Date</p>
                      <p className="mt-1 font-medium text-espresso">{formatDate(tailor.createdAt)}</p>
                    </div>
                    <div className="rounded-xl border border-line bg-ivory/60 p-4">
                      <p className="text-xs text-muted">Approval Status</p>
                      <p className="mt-1 font-semibold capitalize text-espresso">
                        {tailor.approvalStatus}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* B. Customer Management */}
              {activeSection === "customers" && (
                <div>
                  <div className="border-b border-line px-6 py-4">
                    <h2 className="font-serif text-xl font-bold text-espresso">
                      Associated Customers
                    </h2>
                  </div>
                  {customers.length === 0 ? (
                    <EmptySection message="No customers associated with this tailor yet." />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-line bg-ivory/70 text-xs font-semibold uppercase tracking-wider text-muted">
                          <tr>
                            <th className="px-6 py-3.5">Customer Name</th>
                            <th className="px-6 py-3.5">Email</th>
                            <th className="px-6 py-3.5">Phone</th>
                            <th className="px-6 py-3.5">Registration Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {customers.map((c) => (
                            <tr key={c._id || c.email} className="hover:bg-ivory/40">
                              <td className="px-6 py-4 font-semibold text-espresso">{c.name}</td>
                              <td className="px-6 py-4 text-muted">{c.email}</td>
                              <td className="px-6 py-4 text-muted">{c.phone || "—"}</td>
                              <td className="px-6 py-4 text-xs text-muted">
                                {formatDate(c.createdAt)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* C. Body Measurements (View Only) */}
              {activeSection === "measurements" && (
                <div>
                  <div className="flex items-center justify-between border-b border-line px-6 py-4">
                    <h2 className="font-serif text-xl font-bold text-espresso">
                      Body Measurements
                    </h2>
                    <span className="rounded-full border border-line bg-ivory px-3 py-1 text-xs font-semibold text-muted">
                      View Only — Read-Only Monitoring
                    </span>
                  </div>
                  {measurements.length === 0 ? (
                    <EmptySection message="No measurements recorded by this tailor yet." />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-line bg-ivory/70 text-xs font-semibold uppercase tracking-wider text-muted">
                          <tr>
                            <th className="px-6 py-3.5">Customer Name</th>
                            <th className="px-6 py-3.5">Garment Type</th>
                            <th className="px-6 py-3.5">Measurement Date</th>
                            <th className="px-6 py-3.5">Measurement Details</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {measurements.map((m) => (
                            <tr key={m._id} className="hover:bg-ivory/40">
                              <td className="px-6 py-4 font-semibold text-espresso">
                                {m.customerId?.name || "—"}
                              </td>
                              <td className="px-6 py-4 text-espresso">{m.garmentType}</td>
                              <td className="px-6 py-4 text-xs text-muted">
                                {formatDate(m.measurementDate || m.createdAt)}
                              </td>
                              <td className="px-6 py-4">{renderMeasurementDetails(m)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* D. Fabric Selection (View Only) */}
              {activeSection === "fabrics" && (
                <div>
                  <div className="flex items-center justify-between border-b border-line px-6 py-4">
                    <h2 className="font-serif text-xl font-bold text-espresso">
                      Fabric Selections
                    </h2>
                    <span className="rounded-full border border-line bg-ivory px-3 py-1 text-xs font-semibold text-muted">
                      View Only — Read-Only Monitoring
                    </span>
                  </div>
                  {fabricSelections.length === 0 ? (
                    <EmptySection message="No fabric selections associated with this tailor yet." />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-line bg-ivory/70 text-xs font-semibold uppercase tracking-wider text-muted">
                          <tr>
                            <th className="px-6 py-3.5">Fabric Name</th>
                            <th className="px-6 py-3.5">Category</th>
                            <th className="px-6 py-3.5">Color</th>
                            <th className="px-6 py-3.5">Quantity</th>
                            <th className="px-6 py-3.5">Price</th>
                            <th className="px-6 py-3.5">Customer Name</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {fabricSelections.map((f) => (
                            <tr key={f._id} className="hover:bg-ivory/40">
                              <td className="px-6 py-4 font-semibold text-espresso">
                                {f.fabricId?.name || "—"}
                              </td>
                              <td className="px-6 py-4 text-muted">{f.fabricId?.category || "—"}</td>
                              <td className="px-6 py-4 text-muted">
                                {(() => {
                                  const cols = getSelectionColors(f, f.fabricId).filter(
                                    (c) => c && c !== "Standard"
                                  );
                                  if (cols.length === 0) return "—";
                                  return (
                                    <div className="flex flex-wrap gap-1.5">
                                      {cols.map((col) => (
                                        <span
                                          key={col}
                                          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ivory/70 px-2.5 py-0.5 text-xs font-medium text-espresso"
                                        >
                                          <span
                                            className="h-2.5 w-2.5 rounded-full border border-line shrink-0"
                                            style={{ backgroundColor: getColorSwatchHex(col) }}
                                          />
                                          <span>{col}</span>
                                        </span>
                                      ))}
                                    </div>
                                  );
                                })()}
                              </td>
                              <td className="px-6 py-4 text-espresso">
                                {typeof f.quantity === "number" ? `${f.quantity} m` : "Booking Fabric"}
                              </td>
                              <td className="px-6 py-4 font-medium text-espresso">
                                {typeof f.totalPrice === "number"
                                  ? `₹${Number(f.totalPrice).toLocaleString()}`
                                  : typeof f.pricePerMeter === "number"
                                  ? `₹${Number(f.pricePerMeter).toLocaleString()}/m`
                                  : "—"}
                              </td>
                              <td className="px-6 py-4 text-muted">
                                {f.customerId?.name || f.userId?.name || "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* E. Stitch Bookings */}
              {activeSection === "bookings" && (
                <div>
                  <div className="border-b border-line px-6 py-4">
                    <h2 className="font-serif text-xl font-bold text-espresso">Stitch Bookings</h2>
                  </div>
                  {bookings.length === 0 ? (
                    <EmptySection message="No bookings associated with this tailor yet." />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-line bg-ivory/70 text-xs font-semibold uppercase tracking-wider text-muted">
                          <tr>
                            <th className="px-6 py-3.5">Booking ID</th>
                            <th className="px-6 py-3.5">Customer Name</th>
                            <th className="px-6 py-3.5">Garment Type</th>
                            <th className="px-6 py-3.5">Booking Date</th>
                            <th className="px-6 py-3.5">Booking Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {bookings.map((b) => (
                            <tr key={b._id} className="hover:bg-ivory/40">
                              <td className="px-6 py-4 font-mono text-xs font-semibold text-espresso">
                                {shortId(b._id)}
                              </td>
                              <td className="px-6 py-4 font-semibold text-espresso">
                                {b.customerId?.name || "—"}
                              </td>
                              <td className="px-6 py-4 text-espresso">{b.garmentType}</td>
                              <td className="px-6 py-4 text-xs text-muted">
                                {formatDate(b.createdAt)}
                              </td>
                              <td className="px-6 py-4">
                                <span className="inline-flex rounded-full border border-line bg-ivory px-3 py-1 text-xs font-semibold text-espresso">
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
              )}

              {/* F. Trial Scheduling (View Only) */}
              {activeSection === "trials" && (
                <div>
                  <div className="flex items-center justify-between border-b border-line px-6 py-4">
                    <h2 className="font-serif text-xl font-bold text-espresso">
                      Trial Scheduling
                    </h2>
                    <span className="rounded-full border border-line bg-ivory px-3 py-1 text-xs font-semibold text-muted">
                      View Only — Read-Only Monitoring
                    </span>
                  </div>
                  {trials.length === 0 ? (
                    <EmptySection message="No trial schedules associated with this tailor yet." />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-line bg-ivory/70 text-xs font-semibold uppercase tracking-wider text-muted">
                          <tr>
                            <th className="px-6 py-3.5">Customer Name</th>
                            <th className="px-6 py-3.5">Booking ID</th>
                            <th className="px-6 py-3.5">Trial Date</th>
                            <th className="px-6 py-3.5">Trial Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {trials.map((t) => (
                            <tr key={t._id} className="hover:bg-ivory/40">
                              <td className="px-6 py-4 font-semibold text-espresso">
                                {t.customerId?.name || "—"}
                              </td>
                              <td className="px-6 py-4 font-mono text-xs text-muted">
                                {shortId(t.bookingId?._id || t.bookingId)}
                              </td>
                              <td className="px-6 py-4 text-xs text-muted">
                                {formatDate(t.confirmedDate || t.requestedDate)}
                              </td>
                              <td className="px-6 py-4">
                                <span className="inline-flex rounded-full border border-line bg-ivory px-3 py-1 text-xs font-semibold text-espresso">
                                  {t.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* G. Order Management */}
              {activeSection === "orders" && (
                <div>
                  <div className="border-b border-line px-6 py-4">
                    <h2 className="font-serif text-xl font-bold text-espresso">
                      Order Management
                    </h2>
                  </div>
                  {orders.length === 0 ? (
                    <EmptySection message="No orders associated with this tailor yet." />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-line bg-ivory/70 text-xs font-semibold uppercase tracking-wider text-muted">
                          <tr>
                            <th className="px-6 py-3.5">Order ID</th>
                            <th className="px-6 py-3.5">Customer Name</th>
                            <th className="px-6 py-3.5">Order Date</th>
                            <th className="px-6 py-3.5">Order Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {orders.map((o) => (
                            <tr key={o._id} className="hover:bg-ivory/40">
                              <td className="px-6 py-4 font-mono text-xs font-semibold text-espresso">
                                {shortId(o._id)}
                              </td>
                              <td className="px-6 py-4 font-semibold text-espresso">
                                {o.customerId?.name || "—"}
                              </td>
                              <td className="px-6 py-4 text-xs text-muted">
                                {formatDate(o.createdAt)}
                              </td>
                              <td className="px-6 py-4">
                                <span className="inline-flex rounded-full border border-line bg-ivory px-3 py-1 text-xs font-semibold text-espresso">
                                  {o.orderStatus}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
