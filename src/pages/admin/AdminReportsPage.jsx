"use client";

import { useState, useEffect, useCallback } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import {
  Users,
  CalendarCheck,
  PackageCheck,
  IndianRupee,
  Layers,
  Scissors,
  RefreshCw,
  Loader2,
  TrendingUp,
  BarChart2,
  AlertCircle,
} from "lucide-react";
import api, { getErrorMessage } from "@/services/api";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";

// ─── Color palette ──────────────────────────────────────────────────────────
const PIE_COLORS = ["#B89A68", "#29221F", "#898078", "#EAE5DE", "#6b7280"];
const LINE_COLOR = "#B89A68";
const BAR_COLOR  = "#29221F";

// ─── Small helper components ─────────────────────────────────────────────────

function StatCard({ icon: Icon, label, value, iconBg, iconColor }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-soft flex items-center gap-4">
      <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${iconBg}`}>
        <Icon size={22} className={iconColor} />
      </div>
      <div>
        <p className="text-xs font-medium text-muted">{label}</p>
        <p className="mt-0.5 font-serif text-2xl font-bold text-espresso">{value}</p>
      </div>
    </div>
  );
}

function SectionHeading({ icon: Icon, title }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <Icon size={18} className="text-champagne" />
      <h2 className="font-serif text-lg font-bold text-espresso">{title}</h2>
    </div>
  );
}

function ErrorBox({ message }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      <AlertCircle size={16} />
      <span>{message}</span>
    </div>
  );
}

function ChartCard({ children, title, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-soft">
      <SectionHeading icon={Icon} title={title} />
      {children}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ReportsPage() {
  const [overview,  setOverview]  = useState(null);
  const [bookings,  setBookings]  = useState(null);
  const [revenue,   setRevenue]   = useState(null);
  const [customers, setCustomers] = useState(null);
  const [fabrics,   setFabrics]   = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, bk, rv, cu, fb] = await Promise.all([
        api.get("/reports/overview"),
        api.get("/reports/bookings"),
        api.get("/reports/revenue"),
        api.get("/reports/customers"),
        api.get("/reports/fabrics"),
      ]);
      setOverview(ov.data);
      setBookings(bk.data);
      setRevenue(rv.data);
      setCustomers(cu.data);
      setFabrics(fb.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ── Booking pie-chart data ──────────────────────────────────────────────
  const bookingChartData = bookings
    ? [
        { name: "Pending",     value: bookings.pending },
        { name: "Accepted",    value: bookings.accepted },
        { name: "In Progress", value: bookings.inProgress },
        { name: "Completed",   value: bookings.completed },
        { name: "Cancelled",   value: bookings.cancelled },
      ].filter((d) => d.value > 0)
    : [];

  // ── Fabric bar-chart data ───────────────────────────────────────────────
  const fabricChartData = fabrics
    ? fabrics.byCategory.filter((d) => d.count > 0)
    : [];

  return (
    <DashboardLayout defaultTab="analytics">
      <div className="space-y-8">

        {/* ── Page heading ─────────────────────────────────────────────── */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-champagne/15">
              <BarChart2 size={22} className="text-champagne" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-espresso">
                Reports &amp; Analytics
              </h1>
              <p className="text-sm text-muted">Live data from MongoDB</p>
            </div>
          </div>
          <button
            type="button"
            onClick={fetchAll}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2 text-sm font-medium text-espresso shadow-soft hover:border-champagne transition-colors disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin text-champagne" : "text-champagne"} />
            <span>Refresh</span>
          </button>
        </div>

        {/* ── Error ────────────────────────────────────────────────────── */}
        {error && <ErrorBox message={error} />}

        {/* ── Loading skeleton ─────────────────────────────────────────── */}
        {loading && (
          <div className="flex items-center justify-center py-24">
            <Loader2 size={32} className="animate-spin text-champagne" />
          </div>
        )}

        {!loading && !error && overview && (
          <>
            {/* ── Summary cards ──────────────────────────────────────── */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              <StatCard
                icon={Users}
                label="Total Customers"
                value={overview.totalCustomers.toLocaleString()}
                iconBg="bg-blue-50"
                iconColor="text-blue-600"
              />
              <StatCard
                icon={Scissors}
                label="Total Tailors"
                value={(overview.totalTailors ?? 0).toLocaleString()}
                iconBg="bg-purple-50"
                iconColor="text-purple-600"
              />
              <StatCard
                icon={CalendarCheck}
                label="Total Bookings"
                value={overview.totalBookings.toLocaleString()}
                iconBg="bg-champagne/15"
                iconColor="text-champagne"
              />
              <StatCard
                icon={PackageCheck}
                label="Completed Orders"
                value={overview.totalCompletedOrders.toLocaleString()}
                iconBg="bg-green-50"
                iconColor="text-green-600"
              />
              <StatCard
                icon={IndianRupee}
                label="Total Revenue"
                value={`₹${overview.totalRevenue.toLocaleString("en-IN")}`}
                iconBg="bg-amber-50"
                iconColor="text-amber-600"
              />
            </div>

            {/* ── Booking & Revenue row ───────────────────────────────── */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

              {/* Booking status pie chart */}
              <ChartCard icon={CalendarCheck} title="Booking Status Distribution">
                {bookingChartData.length === 0 ? (
                  <p className="py-10 text-center text-sm text-muted">No booking data available</p>
                ) : (
                  <>
                    <div className="mb-4 flex flex-wrap gap-3">
                      {[
                        { label: "Total",       val: bookings.total },
                        { label: "Pending",     val: bookings.pending },
                        { label: "Accepted",    val: bookings.accepted },
                        { label: "In Progress", val: bookings.inProgress },
                        { label: "Completed",   val: bookings.completed },
                        { label: "Cancelled",   val: bookings.cancelled },
                      ].map(({ label, val }) => (
                        <div key={label} className="rounded-lg border border-line bg-ivory px-3 py-1.5 text-center">
                          <p className="text-[11px] text-muted">{label}</p>
                          <p className="text-sm font-bold text-espresso">{val}</p>
                        </div>
                      ))}
                    </div>
                    <ResponsiveContainer width="100%" height={240}>
                      <PieChart>
                        <Pie
                          data={bookingChartData}
                          cx="50%"
                          cy="50%"
                          outerRadius={90}
                          dataKey="value"
                          label={({ name, percent }) =>
                            `${name} ${(percent * 100).toFixed(0)}%`
                          }
                          labelLine={false}
                        >
                          {bookingChartData.map((_, i) => (
                            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(v) => [v, "Bookings"]} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </>
                )}
              </ChartCard>

              {/* Revenue line chart */}
              <ChartCard icon={TrendingUp} title="Monthly Revenue">
                {!revenue || revenue.monthly.length === 0 ? (
                  <p className="py-10 text-center text-sm text-muted">No revenue data available</p>
                ) : (
                  <>
                    <div className="mb-4 flex flex-wrap gap-3">
                      <div className="rounded-lg border border-line bg-ivory px-3 py-1.5 text-center">
                        <p className="text-[11px] text-muted">Total Revenue</p>
                        <p className="text-sm font-bold text-espresso">
                          ₹{revenue.totalRevenue.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div className="rounded-lg border border-line bg-ivory px-3 py-1.5 text-center">
                        <p className="text-[11px] text-muted">Payments</p>
                        <p className="text-sm font-bold text-espresso">
                          {revenue.totalSuccessfulPayments}
                        </p>
                      </div>
                    </div>
                    <ResponsiveContainer width="100%" height={240}>
                      <LineChart data={revenue.monthly} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#EAE5DE" />
                        <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#898078" }} />
                        <YAxis tick={{ fontSize: 11, fill: "#898078" }} tickFormatter={(v) => `₹${v}`} />
                        <Tooltip formatter={(v) => [`₹${v.toLocaleString("en-IN")}`, "Revenue"]} />
                        <Line
                          type="monotone"
                          dataKey="revenue"
                          stroke={LINE_COLOR}
                          strokeWidth={2.5}
                          dot={{ fill: LINE_COLOR, r: 4 }}
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </>
                )}
              </ChartCard>
            </div>

            {/* ── Customer & Fabric row ───────────────────────────────── */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

              {/* Customer analytics */}
              <div className="rounded-2xl border border-line bg-white p-5 shadow-soft space-y-4">
                <SectionHeading icon={Users} title="Customer Analytics" />
                <div className="flex flex-wrap gap-3 mb-2">
                  <div className="rounded-lg border border-line bg-ivory px-4 py-2 text-center">
                    <p className="text-[11px] text-muted">Total Customers</p>
                    <p className="text-xl font-bold text-espresso font-serif">
                      {customers?.total ?? 0}
                    </p>
                  </div>
                  <div className="rounded-lg border border-champagne/30 bg-champagne/10 px-4 py-2 text-center">
                    <p className="text-[11px] text-muted">New This Month</p>
                    <p className="text-xl font-bold text-espresso font-serif">
                      {customers?.newThisMonth ?? 0}
                    </p>
                  </div>
                </div>

                {/* Recent customers table */}
                {customers?.recent?.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-line">
                          <th className="pb-2 text-left text-xs font-semibold text-muted">Name</th>
                          <th className="pb-2 text-left text-xs font-semibold text-muted">Email</th>
                          <th className="pb-2 text-left text-xs font-semibold text-muted">Registered</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {customers.recent.map((c) => (
                          <tr key={c._id} className="hover:bg-ivory transition-colors">
                            <td className="py-2 font-medium text-espresso">{c.name}</td>
                            <td className="py-2 text-muted text-xs">{c.email}</td>
                            <td className="py-2 text-muted text-xs">
                              {new Date(c.createdAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="py-6 text-center text-sm text-muted">No customers registered yet</p>
                )}
              </div>

              {/* Fabric analytics */}
              <div className="rounded-2xl border border-line bg-white p-5 shadow-soft space-y-4">
                <SectionHeading icon={Layers} title="Fabric Analytics" />
                <div className="flex flex-wrap gap-3 mb-2">
                  <div className="rounded-lg border border-line bg-ivory px-4 py-2 text-center">
                    <p className="text-[11px] text-muted">Total Fabrics</p>
                    <p className="text-xl font-bold text-espresso font-serif">
                      {fabrics?.total ?? 0}
                    </p>
                  </div>
                  <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-2 text-center">
                    <p className="text-[11px] text-muted">Available</p>
                    <p className="text-xl font-bold text-green-700 font-serif">
                      {fabrics?.available ?? 0}
                    </p>
                  </div>
                  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-center">
                    <p className="text-[11px] text-muted">Out of Stock</p>
                    <p className="text-xl font-bold text-red-600 font-serif">
                      {fabrics?.outOfStock ?? 0}
                    </p>
                  </div>
                </div>

                {fabricChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={fabricChartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EAE5DE" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#898078" }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#898078" }} />
                      <Tooltip formatter={(v) => [v, "Fabrics"]} />
                      <Bar dataKey="count" fill={BAR_COLOR} radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="py-6 text-center text-sm text-muted">No fabric data available</p>
                )}
              </div>

            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
