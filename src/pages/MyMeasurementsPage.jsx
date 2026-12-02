"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Ruler,
  Plus,
  Pencil,
  Trash2,
  Eye,
  X,
  Save,
  ChevronDown,
} from "lucide-react";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/layout/DashboardLayout";
import api, { getErrorMessage } from "@/services/api";
import {
  GARMENT_TYPES,
  ALL_MEASUREMENT_FIELDS,
  getFieldsForGarment,
  getDisplayFieldsForMeasurement,
} from "@/utils/garmentMeasurements";

const emptyForm = () => ({
  garmentType: "Shirt",
  chest: "", waist: "", hip: "", shoulder: "", neck: "",
  sleeveLength: "", armLength: "", shirtLength: "", trouserLength: "", inseam: "",
  measurementDate: new Date().toISOString().split("T")[0],
  notes: "",
});

export default function MyMeasurementsPage() {
  const [records, setRecords]       = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showForm, setShowForm]     = useState(false);
  const [editing, setEditing]       = useState(null);
  const [viewing, setViewing]       = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [saving, setSaving]         = useState(false);
  const [form, setForm]             = useState(emptyForm());

  const fetchMyMeasurements = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/measurements/my");
      setRecords(data.measurements || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyMeasurements();
  }, [fetchMyMeasurements]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm());
    setShowForm(true);
  };

  const openEdit = (rec) => {
    setEditing(rec._id);
    setForm({
      garmentType:    rec.garmentType || "",
      chest:          rec.chest ?? "",
      waist:          rec.waist ?? "",
      hip:            rec.hip ?? "",
      shoulder:       rec.shoulder ?? "",
      neck:           rec.neck ?? "",
      sleeveLength:   rec.sleeveLength ?? "",
      armLength:      rec.armLength ?? "",
      shirtLength:    rec.shirtLength ?? "",
      trouserLength:  rec.trouserLength ?? "",
      inseam:         rec.inseam ?? "",
      measurementDate: rec.measurementDate
        ? new Date(rec.measurementDate).toISOString().split("T")[0]
        : new Date().toISOString().split("T")[0],
      notes: rec.notes || "",
    });
    setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const activeFields = getFieldsForGarment(form.garmentType);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.garmentType) {
      toast.error("Please select a garment type");
      return;
    }

    const payload = {
      garmentType: form.garmentType,
      notes: form.notes,
      measurementDate: form.measurementDate,
    };
    const activeKeySet = new Set(activeFields.map((f) => f.key));
    for (const { key } of ALL_MEASUREMENT_FIELDS) {
      if (!activeKeySet.has(key)) {
        payload[key] = null;
        continue;
      }
      if (form[key] !== "" && form[key] !== null) {
        const num = Number(form[key]);
        if (isNaN(num) || num < 0) {
          toast.error(`Invalid value for ${key}. Must be a positive number.`);
          return;
        }
        payload[key] = num;
      } else {
        payload[key] = null;
      }
    }

    try {
      setSaving(true);
      if (editing) {
        await api.put(`/measurements/my/${editing}`, payload);
        toast.success("Measurements updated successfully!");
      } else {
        await api.post("/measurements/my", payload);
        toast.success("Measurements saved successfully!");
      }
      setShowForm(false);
      fetchMyMeasurements();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await api.delete(`/measurements/my/${deleteTarget._id}`);
      toast.success("Measurement record deleted.");
      setDeleteTarget(null);
      fetchMyMeasurements();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <DashboardLayout defaultTab="measurements">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#29221F]">
              My Body Measurements
            </h1>
            <p className="mt-1 text-sm text-[#898078]">
              Save your fitting measurements and keep them updated for the tailor.
            </p>
          </div>
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-xl bg-[#B89A68] px-5 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#a0885a] transition-colors"
          >
            <Plus size={18} />
            Add Measurements
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#B89A68] border-t-transparent" />
          </div>
        ) : records.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE5DE] bg-white p-16 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F6F2]">
              <Ruler className="text-[#B89A68]" size={28} />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#29221F]">No Measurements Yet</h3>
            <p className="mt-2 text-sm text-[#898078]">
              Click <strong>+ Add Measurements</strong> to save your first fitting profile.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {records.map((rec) => (
              <div
                key={rec._id}
                className="rounded-2xl border border-[#EAE5DE] bg-white p-5 shadow-sm hover:border-[#B89A68] transition-all"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="inline-block rounded-full bg-[#B89A68]/10 px-3 py-1 text-xs font-semibold text-[#B89A68]">
                      {rec.garmentType}
                    </span>
                    <p className="mt-2 text-xs text-[#898078]">
                      {new Date(rec.measurementDate).toLocaleDateString("en-IN", {
                        day: "numeric", month: "short", year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setViewing(rec)}
                      className="rounded-lg p-2 text-[#898078] hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      title="View"
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      onClick={() => openEdit(rec)}
                      className="rounded-lg p-2 text-[#898078] hover:bg-amber-50 hover:text-amber-600 transition-colors"
                      title="Edit"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(rec)}
                      className="rounded-lg p-2 text-[#898078] hover:bg-red-50 hover:text-red-500 transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-1 text-xs text-[#898078]">
                  {getDisplayFieldsForMeasurement(rec)
                    .filter((f) => f.value !== null && f.value !== undefined)
                    .slice(0, 4)
                    .map((f) => (
                      <span key={f.key}>
                        <strong>{f.label}:</strong> {f.value} cm
                      </span>
                    ))}
                </div>
                {rec.notes && (
                  <p className="mt-2 text-xs text-[#898078] italic truncate">Note: {rec.notes}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EAE5DE] bg-white px-6 py-4">
              <h2 className="font-serif text-xl font-bold text-[#29221F]">
                {editing ? "Edit Measurements" : "Add Measurements"}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-[#898078] hover:bg-[#F8F6F2] transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-[#29221F] mb-1">
                  Garment Type <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    name="garmentType"
                    value={form.garmentType}
                    onChange={handleChange}
                    className="w-full appearance-none rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 pr-10 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
                    required
                  >
                    <option value="">Select garment type...</option>
                    {GARMENT_TYPES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#898078]" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#29221F] mb-1">
                  Measurement Date
                </label>
                <input
                  type="date"
                  name="measurementDate"
                  value={form.measurementDate}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
                />
              </div>

              <div>
                <p className="text-sm font-semibold text-[#29221F] mb-3">
                  Body Measurements{" "}
                  <span className="text-xs font-normal text-[#898078]">
                    (all values in cm — leave blank if not applicable)
                  </span>
                </p>
                {activeFields.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#EAE5DE] bg-[#F8F6F2] p-4 text-center text-xs text-[#898078]">
                    Select a garment type above to display relevant measurement fields.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {activeFields.map(({ key, label, placeholder }) => (
                      <div key={key}>
                        <label className="block text-xs font-medium text-[#898078] mb-1">
                          {label} (cm)
                        </label>
                        <input
                          type="number"
                          name={key}
                          value={form[key]}
                          onChange={handleChange}
                          min="0"
                          step="0.1"
                          placeholder={placeholder || "e.g. 90"}
                          className="w-full rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-2.5 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#29221F] mb-1">
                  Notes <span className="text-xs font-normal text-[#898078]">(optional)</span>
                </label>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Any special fitting notes..."
                  className="w-full rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#B89A68] px-5 py-3 text-sm font-semibold text-white hover:bg-[#a0885a] transition-colors disabled:opacity-60"
                >
                  <Save size={16} />
                  {saving ? "Saving..." : editing ? "Save Changes" : "Save Measurements"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-[#EAE5DE] px-5 py-3 text-sm font-semibold text-[#898078] hover:bg-[#F8F6F2] transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EAE5DE] bg-white px-6 py-4">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#29221F]">
                  {viewing.garmentType} Measurements
                </h2>
                <p className="text-xs text-[#898078] mt-0.5">
                  {new Date(viewing.measurementDate).toLocaleDateString("en-IN", {
                    day: "numeric", month: "long", year: "numeric",
                  })}
                </p>
              </div>
              <button
                onClick={() => setViewing(null)}
                className="rounded-lg p-2 text-[#898078] hover:bg-[#F8F6F2] transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-3">
                {getDisplayFieldsForMeasurement(viewing).map(({ key, label, value }) =>
                  value !== null && value !== undefined ? (
                    <div
                      key={key}
                      className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-3 text-center"
                    >
                      <p className="text-xs text-[#898078]">{label}</p>
                      <p className="mt-1 text-lg font-bold text-[#29221F]">
                        {value} <span className="text-xs font-normal text-[#898078]">cm</span>
                      </p>
                    </div>
                  ) : null
                )}
              </div>
              {viewing.notes && (
                <div className="mt-4 rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] p-4">
                  <p className="text-xs font-semibold text-[#898078] mb-1">Notes</p>
                  <p className="text-sm text-[#29221F]">{viewing.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
              <Trash2 className="text-red-500" size={24} />
            </div>
            <h3 className="font-serif text-lg font-bold text-[#29221F]">Delete Measurement?</h3>
            <p className="mt-2 text-sm text-[#898078]">
              This will permanently delete your <strong>{deleteTarget.garmentType}</strong> measurement record.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex-1 rounded-xl bg-red-500 py-3 text-sm font-semibold text-white hover:bg-red-600 transition-colors disabled:opacity-60"
              >
                {isDeleting ? "Deleting..." : "Yes, Delete"}
              </button>
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-xl border border-[#EAE5DE] py-3 text-sm font-semibold text-[#898078] hover:bg-[#F8F6F2] transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
