"use client";

import { useState, useEffect } from "react";
import { X, Ruler } from "lucide-react";
import toast from "react-hot-toast";
import customerService from "@/services/customerService";
import measurementService from "@/services/measurementService";
import { getErrorMessage } from "@/services/api";

const GARMENT_OPTIONS = [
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

const MEASUREMENT_INPUTS = [
  { key: "chest", label: "Chest (cm)", placeholder: "e.g. 96" },
  { key: "waist", label: "Waist (cm)", placeholder: "e.g. 82" },
  { key: "hip", label: "Hip (cm)", placeholder: "e.g. 98" },
  { key: "shoulder", label: "Shoulder (cm)", placeholder: "e.g. 45" },
  { key: "neck", label: "Neck (cm)", placeholder: "e.g. 39" },
  { key: "sleeveLength", label: "Sleeve Length (cm)", placeholder: "e.g. 62" },
  { key: "armLength", label: "Arm Length (cm)", placeholder: "e.g. 58" },
  { key: "shirtLength", label: "Shirt Length (cm)", placeholder: "e.g. 74" },
  { key: "trouserLength", label: "Trouser Length (cm)", placeholder: "e.g. 102" },
  { key: "inseam", label: "Inseam (cm)", placeholder: "e.g. 78" },
];

export default function MeasurementForm({
  isOpen,
  onClose,
  initialData = null,
  onSuccess,
}) {
  const isEdit = Boolean(initialData);

  const [customers, setCustomers] = useState([]);
  const [customersLoading, setCustomersLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    customerId: "",
    garmentType: "Shirt",
    chest: "",
    waist: "",
    hip: "",
    shoulder: "",
    neck: "",
    sleeveLength: "",
    armLength: "",
    shirtLength: "",
    trouserLength: "",
    inseam: "",
    measurementDate: new Date().toISOString().split("T")[0],
    notes: "",
  });

  useEffect(() => {
    if (isOpen) {
      const fetchCusts = async () => {
        try {
          setCustomersLoading(true);
          const data = await customerService.getCustomers();
          setCustomers(data.customers || []);
        } catch (err) {
          console.error("Failed to fetch customer list:", err);
        } finally {
          setCustomersLoading(false);
        }
      };
      fetchCusts();
    }
  }, [isOpen]);

  useEffect(() => {
    if (initialData) {
      setFormData({
        customerId: initialData.customerId?._id || initialData.customerId || "",
        garmentType: initialData.garmentType || "Shirt",
        chest: initialData.chest ?? "",
        waist: initialData.waist ?? "",
        hip: initialData.hip ?? "",
        shoulder: initialData.shoulder ?? "",
        neck: initialData.neck ?? "",
        sleeveLength: initialData.sleeveLength ?? "",
        armLength: initialData.armLength ?? "",
        shirtLength: initialData.shirtLength ?? "",
        trouserLength: initialData.trouserLength ?? "",
        inseam: initialData.inseam ?? "",
        measurementDate: initialData.measurementDate
          ? new Date(initialData.measurementDate).toISOString().split("T")[0]
          : new Date().toISOString().split("T")[0],
        notes: initialData.notes || "",
      });
      setErrors({});
    } else {
      setFormData({
        customerId: "",
        garmentType: "Shirt",
        chest: "",
        waist: "",
        hip: "",
        shoulder: "",
        neck: "",
        sleeveLength: "",
        armLength: "",
        shirtLength: "",
        trouserLength: "",
        inseam: "",
        measurementDate: new Date().toISOString().split("T")[0],
        notes: "",
      });
      setErrors({});
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.customerId) {
      newErrors.customerId = "Please select a customer";
    }
    if (!formData.garmentType) {
      newErrors.garmentType = "Please select a garment type";
    }

    MEASUREMENT_INPUTS.forEach(({ key, label }) => {
      const val = formData[key];
      if (val !== "" && val !== null && val !== undefined) {
        const num = Number(val);
        if (isNaN(num) || num < 0) {
          newErrors[key] = `${label} must be a positive number`;
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setLoading(true);
      const payload = {
        customerId: formData.customerId,
        garmentType: formData.garmentType,
        measurementDate: formData.measurementDate || new Date(),
        notes: formData.notes.trim(),
      };

      MEASUREMENT_INPUTS.forEach(({ key }) => {
        const val = formData[key];
        payload[key] = val !== "" && val !== null ? Number(val) : null;
      });

      let res;
      if (isEdit) {
        res = await measurementService.updateMeasurement(initialData._id, payload);
        toast.success(res.message || "Measurements updated successfully");
      } else {
        res = await measurementService.createMeasurement(payload);
        toast.success(res.message || "Measurement profile recorded successfully");
      }

      onSuccess(res.measurement);
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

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
          <div className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-champagne/15 text-espresso">
              <Ruler size={20} className="text-champagne" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-espresso">
                {isEdit ? "Edit Measurements" : "Record Body Measurements"}
              </h3>
              <p className="text-xs text-muted">
                {isEdit
                  ? "Update fitting dimensions for this garment profile"
                  : "Save bespoke fitting parameters (in centimeters)"}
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

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Select Customer *
              </label>
              <select
                name="customerId"
                value={formData.customerId}
                onChange={handleChange}
                disabled={customersLoading || isEdit}
                className={`mt-1.5 w-full rounded-xl border bg-ivory/30 px-3.5 py-2.5 text-sm text-espresso focus:bg-white focus:outline-none focus:ring-2 focus:ring-champagne/40 ${
                  errors.customerId ? "border-rose-400" : "border-line"
                } ${isEdit ? "opacity-75 cursor-not-allowed" : ""}`}
              >
                <option value="">
                  {customersLoading ? "Loading customers..." : "— Choose a Customer —"}
                </option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.email})
                  </option>
                ))}
              </select>
              {errors.customerId && (
                <p className="mt-1 text-xs text-rose-500">{errors.customerId}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Garment Type *
              </label>
              <select
                name="garmentType"
                value={formData.garmentType}
                onChange={handleChange}
                className={`mt-1.5 w-full rounded-xl border bg-ivory/30 px-3.5 py-2.5 text-sm text-espresso focus:bg-white focus:outline-none focus:ring-2 focus:ring-champagne/40 ${
                  errors.garmentType ? "border-rose-400" : "border-line"
                }`}
              >
                {GARMENT_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              {errors.garmentType && (
                <p className="mt-1 text-xs text-rose-500">{errors.garmentType}</p>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Fitting Dimensions
              </span>
              <span className="text-[11px] font-medium text-champagne">
                All measurements in centimeters (cm)
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {MEASUREMENT_INPUTS.map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label className="block text-[11px] font-medium text-muted truncate">
                    {label}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    name={key}
                    value={formData[key]}
                    onChange={handleChange}
                    placeholder={placeholder}
                    className={`mt-1 w-full rounded-lg border bg-ivory/30 px-2.5 py-2 text-sm text-espresso placeholder:text-muted/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-champagne/40 ${
                      errors[key] ? "border-rose-400" : "border-line"
                    }`}
                  />
                  {errors[key] && (
                    <p className="mt-0.5 text-[10px] text-rose-500 truncate">{errors[key]}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Measurement Date
              </label>
              <input
                type="date"
                name="measurementDate"
                value={formData.measurementDate}
                onChange={handleChange}
                className="mt-1.5 w-full rounded-xl border border-line bg-ivory/30 px-3.5 py-2.5 text-sm text-espresso focus:bg-white focus:outline-none focus:ring-2 focus:ring-champagne/40"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Tailoring Notes
              </label>
              <textarea
                name="notes"
                rows={2}
                value={formData.notes}
                onChange={handleChange}
                placeholder="e.g. Slim fit posture, slight shoulder drop..."
                className="mt-1.5 w-full rounded-xl border border-line bg-ivory/30 px-3.5 py-2 text-sm text-espresso placeholder:text-muted/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-champagne/40"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-line pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-line px-4 py-2.5 text-xs font-semibold text-espresso hover:bg-ivory transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-champagne px-5 py-2.5 text-xs font-semibold text-white shadow-soft hover:bg-champagne/90 active:scale-[0.98] transition-all disabled:opacity-60"
            >
              {loading
                ? isEdit
                  ? "Saving..."
                  : "Recording..."
                : isEdit
                ? "Save Measurements"
                : "Save Measurements"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
