"use client";

import { useState, useEffect, useCallback } from "react";
import { CalendarClock, ChevronDown, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import Link from "next/link";
import DashboardLayout from "@/components/layout/DashboardLayout";
import bookingService from "@/services/bookingService";
import trialService from "@/services/trialService";
import { getErrorMessage } from "@/services/api";

const ELIGIBLE_STATUSES = ["Accepted", "In Progress"];

const TIME_SLOTS = [
  "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
  "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM",
  "01:00 PM", "01:30 PM", "02:00 PM", "02:30 PM",
  "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM",
  "05:00 PM",
];

const emptyForm = () => ({
  bookingId: "",
  requestedDate: "",
  requestedTime: "",
  instructions: "",
});

export default function ScheduleTrialPage() {
  const router = useRouter();
  const [form, setForm] = useState(emptyForm());
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchEligibleBookings = useCallback(async () => {
    try {
      setLoading(true);
      const data = await bookingService.getBookings();
      const eligible = (data.bookings || []).filter((b) =>
        ELIGIBLE_STATUSES.includes(b.status)
      );
      setBookings(eligible);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEligibleBookings();
  }, [fetchEligibleBookings]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.bookingId) {
      toast.error("Please select a booking");
      return;
    }
    if (!form.requestedDate) {
      toast.error("Please select a trial date");
      return;
    }
    if (!form.requestedTime) {
      toast.error("Please select a trial time");
      return;
    }

    try {
      setSaving(true);
      await trialService.createTrial({
        bookingId: form.bookingId,
        requestedDate: form.requestedDate,
        requestedTime: form.requestedTime,
        instructions: form.instructions,
      });
      toast.success("Trial request submitted successfully!");
      router.push("/my-trials");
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

  const shortId = (id) => String(id).slice(-6).toUpperCase();

  return (
    <DashboardLayout defaultTab="trials">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#B89A68]/15">
            <CalendarClock size={22} className="text-[#B89A68]" />
          </div>
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#29221F]">
              Schedule a Trial
            </h1>
            <p className="mt-0.5 text-sm text-[#898078]">
              Request a fitting trial for an accepted or in-progress booking.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#B89A68] border-t-transparent" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE5DE] bg-white p-12 text-center shadow-sm space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F6F2]">
              <CalendarClock size={28} className="text-[#B89A68]" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#29221F]">
              No Eligible Bookings
            </h3>
            <p className="text-sm text-[#898078]">
              You can only request a trial for bookings that are{" "}
              <strong>Accepted</strong> or <strong>In Progress</strong>.
            </p>
            <Link
              href="/my-bookings"
              className="inline-flex items-center gap-2 rounded-xl border border-[#EAE5DE] px-5 py-2.5 text-sm font-semibold text-[#29221F] hover:bg-[#F8F6F2] transition-colors"
            >
              View My Bookings
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#EAE5DE] bg-white p-6 shadow-sm space-y-5"
          >
            {/* Select Booking */}
            <div>
              <label className="block text-sm font-semibold text-[#29221F] mb-1">
                Select Booking <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  name="bookingId"
                  value={form.bookingId}
                  onChange={handleChange}
                  required
                  className="w-full appearance-none rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 pr-10 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
                >
                  <option value="">Select a booking...</option>
                  {bookings.map((b) => (
                    <option key={b._id} value={b._id}>
                      #{shortId(b._id)} — {b.garmentType}{" "}
                      {b.fabricId ? `(${b.fabricId.name})` : ""} [{b.status}]
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#898078]"
                />
              </div>
              <p className="mt-1 text-xs text-[#898078]">
                Only Accepted or In Progress bookings are shown.
              </p>
            </div>

            {/* Trial Date */}
            <div>
              <label className="block text-sm font-semibold text-[#29221F] mb-1">
                Preferred Trial Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="requestedDate"
                value={form.requestedDate}
                onChange={handleChange}
                min={minDate}
                required
                className="w-full rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
              />
            </div>

            {/* Trial Time */}
            <div>
              <label className="block text-sm font-semibold text-[#29221F] mb-1">
                Preferred Trial Time <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  name="requestedTime"
                  value={form.requestedTime}
                  onChange={handleChange}
                  required
                  className="w-full appearance-none rounded-xl border border-[#EAE5DE] bg-[#F8F6F2] px-4 py-3 pr-10 text-sm text-[#29221F] focus:border-[#B89A68] focus:outline-none focus:ring-2 focus:ring-[#B89A68]/20"
                >
                  <option value="">Select a time slot...</option>
                  {TIME_SLOTS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#898078]"
                />
              </div>
            </div>

            {/* Instructions */}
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
                placeholder="e.g. sleeve adjustment, collar fitting, specific alterations..."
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
                <CheckCircle size={17} />
                {saving ? "Submitting..." : "Request Trial"}
              </button>
              <button
                type="button"
                onClick={() => router.push("/my-trials")}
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
