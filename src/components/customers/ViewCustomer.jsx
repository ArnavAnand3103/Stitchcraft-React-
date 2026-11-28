"use client";

import { X, User, Mail, Phone, MapPin, Calendar, CheckCircle2 } from "lucide-react";

export default function ViewCustomer({ customer, isOpen, onClose }) {
  if (!isOpen || !customer) return null;

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-espresso/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg rounded-2xl border border-line bg-white p-6 shadow-2xl z-10 sm:p-8">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-champagne/15 text-espresso font-serif font-bold text-lg">
              {customer.name ? customer.name.charAt(0).toUpperCase() : "C"}
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-espresso">{customer.name}</h3>
              <p className="text-xs text-muted">Customer Dossier</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted hover:bg-ivory hover:text-espresso"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-6 space-y-4">
          <div className="flex items-start gap-3.5 rounded-xl border border-line/70 bg-ivory/30 p-3.5">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white border border-line text-muted">
              <Mail size={16} className="text-champagne" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Email Address</p>
              <p className="text-sm font-medium text-espresso break-words">{customer.email}</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 rounded-xl border border-line/70 bg-ivory/30 p-3.5">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white border border-line text-muted">
              <Phone size={16} className="text-champagne" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Phone Number</p>
              <p className="text-sm font-medium text-espresso">{customer.phone || "Not provided"}</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 rounded-xl border border-line/70 bg-ivory/30 p-3.5">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white border border-line text-muted">
              <MapPin size={16} className="text-champagne" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Address</p>
              <p className="text-sm font-medium text-espresso">{customer.address || "No address on record"}</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 rounded-xl border border-line/70 bg-ivory/30 p-3.5">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white border border-line text-muted">
              <CheckCircle2 size={16} className="text-champagne" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Status</p>
              <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 capitalize">
                {customer.status || "active"}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-3.5 rounded-xl border border-line/70 bg-ivory/30 p-3.5">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white border border-line text-muted">
              <Calendar size={16} className="text-champagne" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Registered On</p>
              <p className="text-sm font-medium text-espresso">{formatDate(customer.createdAt)}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-line pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-espresso px-5 py-2.5 text-xs font-semibold text-white shadow-soft hover:bg-espresso/90 transition-all"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
}
