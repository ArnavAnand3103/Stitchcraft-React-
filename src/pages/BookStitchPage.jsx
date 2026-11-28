"use client";

import { useState, useEffect, useCallback } from "react";
import { CalendarCheck, ChevronDown, Save, X, Scissors } from "lucide-react";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/layout/DashboardLayout";
import api, { getErrorMessage } from "@/services/api";
import bookingService from "@/services/bookingService";
import { useRouter } from "next/navigation";

const GARMENT_TYPES = [
  "Shirt",
  "T-Shirt",
  "Trouser",
  "Jeans",
  "Kurta",
  "Suit",
  "Other",
];

const emptyForm = () => ({
  garmentType: "",
  measurementId: "",
  fabricId: "",
  deliveryDate: "",
  instructions: "",
});

export default function BookStitchPage() {
  const router = useRouter();
  const [form, setForm] = useState(emptyForm());
  const [measurements, setMeasurements] = useState([]);
  const [fabrics, setFabrics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [measRes, fabRes] = await Promise.all([
        api.get("/measurements/my"),
        api.get("/fabrics"),
      ]);
      setMeasurements(measRes.data.measurements || []);
      setFabrics(fabRes.data.fabrics || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.garmentType) {
      toast.error("Please select a garment type");
      return;
    }
    if (!form.deliveryDate) {
      toast.error("Please select a delivery date");
      return;
    }

    const selectedDate = new Date(form.deliveryDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate <= today) {
      toast.error("Delivery date must be a future date");
      return;
    }

    const payload = {
      garmentType: form.garmentType,
      deliveryDate: form.deliveryDate,
      instructions: form.instructions,
    };
    if (form.measurementId) payload.measurementId = form.measurementId;
    if (form.fabricId) payload.fabricId = form.fabricId;

    try {
      setSaving(true);
      await bookingService.createBooking(payload);
      toast.success("Booking placed successfully!");
      router.push("/my-bookings");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // Min date = tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];

  return (
    <DashboardLayout defaultTab="bookings">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#B89A68]/15">
            <Scissors size={22} className="text-[#B89A68]" />
          </div>
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#29221F]">
              Book a Stitch
            </h1>
            <p className="mt-0.5 text-sm text-[#898078]">
              Fill in your garment details to place a tailoring order.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#B89A68] border-t-transparent" />
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#EAE5DE] bg-white p-6 shadow-sm space-y-5"
          >
            {/* Garment Type */}
            <div>
              <label className="block text-sm font-semibold text-[#29221F] mb-1">
                Garment Type <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  name="garmentType"
                  value={form.garmentType}
                  onChange={handleChange}
                  required
                  className="w-full appearance-none rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 pr-10 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
                >
                  <option value="">Select garment type...</option>
                  {GARMENT_TYPES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#898078]"
                />
              </div>
            </div>

            {/* Select Measurement */}
            <div>
              <label className="block text-sm font-semibold text-[#29221F] mb-1">
                Select Measurement{" "}
                <span className="text-xs font-normal text-[#898078]">
                  (optional)
                </span>
              </label>
              {measurements.length === 0 ? (
                <p className="rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 text-sm text-[#898078]">
                  No saved measurements found.{" "}
                  <a
                    href="/my-measurements"
                    className="text-[#B89A68] underline hover:text-[#a0885a]"
                  >
                    Add measurements
                  </a>{" "}
                  first for best results.
                </p>
              ) : (
                <div className="relative">
                  <select
                    name="measurementId"
                    value={form.measurementId}
                    onChange={handleChange}
                    className="w-full appearance-none rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 pr-10 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
                  >
                    <option value="">No measurement selected</option>
                    {measurements.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.garmentType}
                        {m.chest ? ` — Chest: ${m.chest} cm` : ""}
                        {m.measurementDate
                          ? ` (${new Date(m.measurementDate).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })})`
                          : ""}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#898078]"
                  />
                </div>
              )}
            </div>

            {/* Select Fabric */}
            <div>
              <label className="block text-sm font-semibold text-[#29221F] mb-1">
                Select Fabric{" "}
                <span className="text-xs font-normal text-[#898078]">
                  (optional)
                </span>
              </label>
              <div className="relative">
                <select
                  name="fabricId"
                  value={form.fabricId}
                  onChange={handleChange}
                  className="w-full appearance-none rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 pr-10 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
                >
                  <option value="">No fabric selected</option>
                  {fabrics.map((f) => (
                    <option key={f._id} value={f._id}>
                      {f.name} — {f.category}, {f.color} (₹{f.pricePerMeter}/m)
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#898078]"
                />
              </div>
            </div>

            {/* Delivery Date */}
            <div>
              <label className="block text-sm font-semibold text-[#29221F] mb-1">
                Preferred Delivery Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="deliveryDate"
                value={form.deliveryDate}
                onChange={handleChange}
                min={minDate}
                required
                className="w-full rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
              />
            </div>

            {/* Additional Instructions */}
            <div>
              <label className="block text-sm font-semibold text-[#29221F] mb-1">
                Additional Instructions{" "}
                <span className="text-xs font-normal text-[#898078]">
                  (optional)
                </span>
              </label>
              <textarea
                name="instructions"
                value={form.instructions}
                onChange={handleChange}
                rows={3}
                placeholder="e.g. slim fit, button style, collar preference..."
                className="w-full rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20 resize-none"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#B89A68] px-5 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#a0885a] transition-colors disabled:opacity-60"
              >
                <CalendarCheck size={17} />
                {saving ? "Placing Booking..." : "Book Now"}
              </button>
              <button
                type="button"
                onClick={() => router.push("/my-bookings")}
                className="rounded-xl border border-[#EAE5DE] px-5 py-3 text-sm font-semibold text-[#898078] hover:bg-[#F8F6F2] transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
