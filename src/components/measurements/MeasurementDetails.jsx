"use client";

import { X, Calendar, Shirt, User, FileText, Ruler } from "lucide-react";
import MeasurementCard from "./MeasurementCard";

export default function MeasurementDetails({ measurement, isOpen, onClose }) {
  if (!isOpen || !measurement) return null;

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const fields = [
    { label: "Chest", value: measurement.chest },
    { label: "Waist", value: measurement.waist },
    { label: "Hip", value: measurement.hip },
    { label: "Shoulder", value: measurement.shoulder },
    { label: "Neck", value: measurement.neck },
    { label: "Sleeve Length", value: measurement.sleeveLength },
    { label: "Arm Length", value: measurement.armLength },
    { label: "Shirt Length", value: measurement.shirtLength },
    { label: "Trouser Length", value: measurement.trouserLength },
    { label: "Inseam", value: measurement.inseam },
  ];

  const customerName = measurement.customerId?.name || "Unknown Customer";
  const customerEmail = measurement.customerId?.email || "";

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        className="fixed inset-0 bg-espresso/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-2xl rounded-2xl border border-line bg-white p-6 shadow-2xl z-10 sm:p-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-champagne/15 text-espresso">
              <Ruler size={20} className="text-champagne" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-espresso">
                Fitting Dossier: {measurement.garmentType}
              </h3>
              <p className="text-xs text-muted">
                {customerName} {customerEmail && `• ${customerEmail}`}
              </p>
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

        {/* Customer & Garment Meta Banner */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3 rounded-xl border border-line bg-ivory/30 p-4">
          <div className="flex items-center gap-2.5">
            <User size={16} className="text-champagne shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-muted">Patron</p>
              <p className="text-xs font-semibold text-espresso truncate">{customerName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Shirt size={16} className="text-champagne shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-muted">Garment</p>
              <p className="text-xs font-semibold text-espresso truncate">{measurement.garmentType}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Calendar size={16} className="text-champagne shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-muted">Date Measured</p>
              <p className="text-xs font-semibold text-espresso truncate">
                {formatDate(measurement.measurementDate)}
              </p>
            </div>
          </div>
        </div>

        {/* Measurements Grid (cm) */}
        <div className="mt-6">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">
            Fitting Metrics (all in centimeters)
          </h4>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {fields.map((f) => (
              <MeasurementCard key={f.label} label={f.label} value={f.value} />
            ))}
          </div>
        </div>

        {/* Notes */}
        {measurement.notes && (
          <div className="mt-6 rounded-xl border border-line bg-ivory/20 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted mb-1">
              <FileText size={14} className="text-champagne" />
              <span>Tailor Notes</span>
            </div>
            <p className="text-sm text-espresso whitespace-pre-wrap">{measurement.notes}</p>
          </div>
        )}

        {/* Close Button */}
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
