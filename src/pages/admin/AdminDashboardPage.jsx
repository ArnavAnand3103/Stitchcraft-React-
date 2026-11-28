"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Users, Ruler, Layers, ChevronRight, ShieldCheck } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import WelcomeSection from "@/components/dashboard/WelcomeSection";
import { useAuth } from "@/components/providers/AuthProvider";
import LoadingSpinner from "@/components/common/LoadingSpinner";

export default function AdminDashboardPage() {
  const { user, loading } = useAuth();

  if (loading || !user || user.role !== "admin") {
    return (
      <div className="grid min-h-screen place-items-center bg-ivory">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <DashboardLayout defaultTab="dashboard">
      <WelcomeSection name={user.name} />

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {/* Customer Management Shortcut Card */}
        <Link
          href="/admin/customers"
          className="group flex flex-col justify-between rounded-2xl border border-line bg-white p-6 shadow-soft transition-all hover:border-champagne hover:shadow-md"
        >
          <div className="flex items-start gap-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-champagne/15 text-espresso">
              <Users size={24} className="text-champagne transition-transform group-hover:scale-110" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-espresso group-hover:text-champagne transition-colors">
                Customer Management
              </h3>
              <p className="mt-1 text-xs text-muted">
                Manage patron directory, view statistics, edit records, and add new patrons.
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-end text-xs font-semibold text-champagne">
            <span>Open Directory</span>
            <ChevronRight size={16} className="transition-transform group-hover:translate-x-1" />
          </div>
        </Link>

        {/* Body Measurements Shortcut Card */}
        <Link
          href="/admin/measurements"
          className="group flex flex-col justify-between rounded-2xl border border-line bg-white p-6 shadow-soft transition-all hover:border-champagne hover:shadow-md"
        >
          <div className="flex items-start gap-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600">
              <Ruler size={24} className="text-blue-600 transition-transform group-hover:scale-110" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-espresso group-hover:text-blue-600 transition-colors">
                Body Measurements
              </h3>
              <p className="mt-1 text-xs text-muted">
                Record and manage fitting metrics in cm across shirts, trousers, suits, and dresses.
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-end text-xs font-semibold text-blue-600">
            <span>Manage Measurements</span>
            <ChevronRight size={16} className="transition-transform group-hover:translate-x-1" />
          </div>
        </Link>

        {/* Fabric Management Shortcut Card */}
        <Link
          href="/admin/fabrics"
          className="group flex flex-col justify-between rounded-2xl border border-line bg-white p-6 shadow-soft transition-all hover:border-champagne hover:shadow-md"
        >
          <div className="flex items-start gap-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-purple-50 text-purple-600">
              <Layers size={24} />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-espresso group-hover:text-champagne transition-colors">
                Fabric Inventory
              </h3>
              <p className="mt-1 text-xs text-muted">
                Manage textile inventory, stock meters, price per meter, and add new fabric weaves.
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-end text-xs font-semibold text-purple-600">
            <span>Manage Fabrics</span>
            <ChevronRight size={16} className="transition-transform group-hover:translate-x-1" />
          </div>
        </Link>

        {/* System Administration Overview Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-white p-6 shadow-soft">
          <div className="flex items-start gap-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-espresso">
                System Administration
              </h3>
              <p className="mt-1 text-xs text-muted">
                Admin session verified. System policies, role enforcement, and encrypted database active.
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-muted">
            <span>Role: Administrator</span>
            <span className="font-medium text-emerald-600">Online & Secured</span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
