"use client";

import {
  Users,
  Ruler,
  Layers,
  CalendarCheck,
  CalendarClock,
  PackageCheck,
  CreditCard,
  Bell,
  BarChart3,
  Settings,
  ShieldAlert,
  ArrowRight,
  Clock,
  ClipboardList,
} from "lucide-react";
import Link from "next/link";

export default function ModuleView({ tab, user }) {
  if (tab === "customers") {
    if (user?.role === "tailor") {
      return (
        <div className="rounded-2xl border border-line bg-white p-8 shadow-soft text-center max-w-xl mx-auto space-y-4">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-600">
            <Users size={28} />
          </div>
          <h2 className="font-serif text-2xl font-bold text-espresso">Live Customer Directory</h2>
          <p className="text-sm text-muted">
            The complete Customer Management module with live MongoDB integration is ready.
          </p>
          <div className="pt-2">
            <Link
              href="/tailor/customers"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              <span>Open Customer Management</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="rounded-2xl border border-line bg-white p-8 shadow-soft text-center max-w-xl mx-auto space-y-4">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-50 text-amber-600">
          <ShieldAlert size={28} />
        </div>
        <h2 className="font-serif text-2xl font-bold text-espresso">Tailor Access Required</h2>
        <p className="text-sm text-muted">
          Customer directory management is restricted to approved Atelier Tailors. Please sign in with an approved tailor account to view or manage customer records.
        </p>
      </div>
    );
  }

  if (tab === "measurements") {
    if (user?.role === "tailor") {
      return (
        <div className="rounded-2xl border border-line bg-white p-8 shadow-soft text-center max-w-xl mx-auto space-y-4">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-champagne/15 text-espresso">
            <Ruler size={28} className="text-champagne" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-espresso">Live Body Measurements</h2>
          <p className="text-sm text-muted">
            The complete Body Measurements module with fitting dimensions in centimeters is ready.
          </p>
          <div className="pt-2">
            <Link
              href="/tailor/measurements"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              <span>Open Body Measurements</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="rounded-2xl border border-line bg-white p-8 shadow-soft text-center max-w-xl mx-auto space-y-4">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-champagne/15">
          <Ruler size={28} className="text-champagne" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-espresso">My Body Measurements</h2>
        <p className="text-sm text-muted">
          Save your fitting measurements so the tailor can prepare your garments perfectly.
          Your measurements are private and visible only to you and the tailor.
        </p>
        <div className="pt-2">
          <Link
            href="/my-measurements"
            className="inline-flex items-center gap-2 rounded-xl bg-[#B89A68] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#a0885a] transition-colors"
          >
            <span>View & Edit My Measurements</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  if (tab === "fabrics") {
    if (user?.role === "tailor") {
      return (
        <div className="rounded-2xl border border-line bg-white p-8 shadow-soft text-center max-w-xl mx-auto space-y-4">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-600">
            <Layers size={28} />
          </div>
          <h2 className="font-serif text-2xl font-bold text-espresso">Live Fabric Management</h2>
          <p className="text-sm text-muted">
            The complete Fabric Inventory module with MongoDB stock tracking and pricing is ready.
          </p>
          <div className="pt-2">
            <Link
              href="/tailor/fabrics"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              <span>Open Fabric Management</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="rounded-2xl border border-line bg-white p-8 shadow-soft text-center max-w-xl mx-auto space-y-4">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-champagne/15 text-espresso">
          <Layers size={28} className="text-champagne" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-espresso">Curated Fabric Collection</h2>
        <p className="text-sm text-muted">
          Browse Egyptian cottons, mulberry silks, pure linens and select fabrics for your custom garments.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link
            href="/fabrics"
            className="inline-flex items-center gap-2 rounded-xl bg-champagne px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-champagne/90 transition-colors"
          >
            <span>Browse Fabric Catalog</span>
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/my-fabrics"
            className="inline-flex items-center gap-2 rounded-xl border border-line px-5 py-3 text-sm font-semibold text-espresso hover:bg-ivory transition-colors"
          >
            <span>View My Selections</span>
          </Link>
        </div>
      </div>
    );
  }

  if (tab === "bookings") {
    if (user?.role === "tailor") {
      return (
        <div className="rounded-2xl border border-line bg-white p-8 shadow-soft text-center max-w-xl mx-auto space-y-4">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-600">
            <CalendarCheck size={28} />
          </div>
          <h2 className="font-serif text-2xl font-bold text-espresso">Stitch Booking Management</h2>
          <p className="text-sm text-muted">
            View and manage all customer tailoring bookings, update statuses and track orders.
          </p>
          <div className="pt-2">
            <Link
              href="/tailor/bookings"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              <span>Open Booking Management</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="rounded-2xl border border-line bg-white p-8 shadow-soft text-center max-w-xl mx-auto space-y-4">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-champagne/15">
          <CalendarCheck size={28} className="text-champagne" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-espresso">Stitch Booking</h2>
        <p className="text-sm text-muted">
          Book a tailoring order with your preferred garment, fabric and delivery date.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link
            href="/book-stitch"
            className="inline-flex items-center gap-2 rounded-xl bg-champagne px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-champagne/90 transition-colors"
          >
            <span>Book a Stitch</span>
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/my-bookings"
            className="inline-flex items-center gap-2 rounded-xl border border-line px-5 py-3 text-sm font-semibold text-espresso hover:bg-ivory transition-colors"
          >
            <ClipboardList size={16} />
            <span>My Bookings</span>
          </Link>
        </div>
      </div>
    );
  }

  if (tab === "trials") {
    if (user?.role === "tailor") {
      return (
        <div className="rounded-2xl border border-line bg-white p-8 shadow-soft text-center max-w-xl mx-auto space-y-4">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-600">
            <CalendarClock size={28} />
          </div>
          <h2 className="font-serif text-2xl font-bold text-espresso">Trial Scheduling Management</h2>
          <p className="text-sm text-muted">
            View and manage all customer fitting trial requests, confirm dates and mark completions.
          </p>
          <div className="pt-2">
            <Link
              href="/tailor/trials"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              <span>Open Trial Management</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="rounded-2xl border border-line bg-white p-8 shadow-soft text-center max-w-xl mx-auto space-y-4">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-champagne/15">
          <CalendarClock size={28} className="text-champagne" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-espresso">Trial Scheduling</h2>
        <p className="text-sm text-muted">
          Schedule a fitting trial for your accepted booking to ensure the perfect fit.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link
            href="/schedule-trial"
            className="inline-flex items-center gap-2 rounded-xl bg-champagne px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-champagne/90 transition-colors"
          >
            <span>Request a Trial</span>
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/my-trials"
            className="inline-flex items-center gap-2 rounded-xl border border-line px-5 py-3 text-sm font-semibold text-espresso hover:bg-ivory transition-colors"
          >
            <ClipboardList size={16} />
            <span>My Trials</span>
          </Link>
        </div>
      </div>
    );
  }

  if (tab === "payments") {
    if (user?.role === "tailor") {
      return (
        <div className="rounded-2xl border border-line bg-white p-8 shadow-soft text-center max-w-xl mx-auto space-y-4">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-600">
            <CreditCard size={28} />
          </div>
          <h2 className="font-serif text-2xl font-bold text-espresso">Payment Management</h2>
          <p className="text-sm text-muted">
            View all customer payment records, update statuses and monitor outstanding balances.
          </p>
          <div className="pt-2">
            <Link
              href="/tailor/payments"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              <span>Open Payment Management</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="rounded-2xl border border-line bg-white p-8 shadow-soft text-center max-w-xl mx-auto space-y-4">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-champagne/15">
          <CreditCard size={28} className="text-champagne" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-espresso">Payments</h2>
        <p className="text-sm text-muted">
          Record payments for your orders and view your full payment history.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link
            href="/make-payment"
            className="inline-flex items-center gap-2 rounded-xl bg-champagne px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-champagne/90 transition-colors"
          >
            <span>Make a Payment</span>
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/my-payments"
            className="inline-flex items-center gap-2 rounded-xl border border-line px-5 py-3 text-sm font-semibold text-espresso hover:bg-ivory transition-colors"
          >
            <ClipboardList size={16} />
            <span>My Payments</span>
          </Link>
        </div>
      </div>
    );
  }

  if (tab === "orders") {
    if (user?.role === "tailor") {
      return (
        <div className="rounded-2xl border border-line bg-white p-8 shadow-soft text-center max-w-xl mx-auto space-y-4">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-600">
            <PackageCheck size={28} />
          </div>
          <h2 className="font-serif text-2xl font-bold text-espresso">Order Management</h2>
          <p className="text-sm text-muted">
            View and manage all customer tailoring orders, update statuses and delivery dates.
          </p>
          <div className="pt-2">
            <Link
              href="/tailor/orders"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              <span>Open Order Management</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="rounded-2xl border border-line bg-white p-8 shadow-soft text-center max-w-xl mx-auto space-y-4">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-champagne/15">
          <PackageCheck size={28} className="text-champagne" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-espresso">Order Tracker</h2>
        <p className="text-sm text-muted">
          Track the progress of your tailoring orders from placement to delivery.
        </p>
        <div className="pt-2">
          <Link
            href="/my-orders"
            className="inline-flex items-center gap-2 rounded-xl bg-champagne px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-champagne/90 transition-colors"
          >
            <span>Track My Orders</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  if (tab === "analytics") {
    if (user?.role === "tailor" || user?.role === "admin") {
      return (
        <div className="rounded-2xl border border-line bg-white p-8 shadow-soft text-center max-w-xl mx-auto space-y-4">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-600">
            <BarChart3 size={28} />
          </div>
          <h2 className="font-serif text-2xl font-bold text-espresso">Reports &amp; Analytics</h2>
          <p className="text-sm text-muted">
            View live charts and statistics for bookings, revenue, customers and fabrics.
          </p>
          <div className="pt-2">
            <Link
              href={user?.role === "admin" ? "/admin/reports" : "/tailor/reports"}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              <span>Open Reports</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="rounded-2xl border border-line bg-white p-8 shadow-soft text-center max-w-xl mx-auto space-y-4">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-ivory text-champagne">
          <BarChart3 size={28} className="text-champagne" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-espresso">Reports &amp; Analytics</h2>
        <p className="text-sm text-muted">
          Analytics and reports are available for administrators and approved tailors only.
        </p>
      </div>
    );
  }

  if (tab === "notifications") {
    const notifHref =
      user?.role === "admin"
        ? "/admin/notifications"
        : user?.role === "tailor"
        ? "/tailor/notifications"
        : "/notifications";
    return (
      <div className="rounded-2xl border border-line bg-white p-8 shadow-soft text-center max-w-xl mx-auto space-y-4">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-champagne/15">
          <Bell size={28} className="text-champagne" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-espresso">Notifications</h2>
        <p className="text-sm text-muted">
          View your activity updates, booking alerts, trial confirmations and payment receipts.
        </p>
        <div className="pt-2">
          <Link
            href={notifHref}
            className="inline-flex items-center gap-2 rounded-xl bg-champagne px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-champagne/90 transition-colors"
          >
            <span>View Notifications</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  if (tab === "settings") {
    return (
      <div className="rounded-2xl border border-line bg-white p-8 shadow-soft text-center max-w-xl mx-auto space-y-4">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-champagne/15">
          <Settings size={28} className="text-champagne" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-espresso">Profile &amp; Settings</h2>
        <p className="text-sm text-muted">
          Manage your personal information, change your password and update your preferences.
        </p>
        <div className="pt-2">
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 rounded-xl bg-champagne px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-champagne/90 transition-colors"
          >
            <span>Open Profile &amp; Settings</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  const moduleNames = {
    analytics: "Reports & Analytics",
  };

  const name = moduleNames[tab] || tab;

  return (
    <div className="rounded-2xl border border-line bg-white p-10 shadow-soft text-center max-w-lg mx-auto space-y-4">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-ivory text-champagne">
        <Clock size={28} />
      </div>
      <h2 className="font-serif text-2xl font-bold text-espresso">{name}</h2>
      <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
        Scheduled for Next Phase
      </span>
      <p className="text-sm text-muted">
        This module is currently in development. Database models, CRUD endpoints, and live interfaces will be added in upcoming phases.
      </p>
    </div>
  );
}
