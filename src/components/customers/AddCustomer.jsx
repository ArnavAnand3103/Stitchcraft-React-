"use client";

import { useState } from "react";
import { X, UserPlus } from "lucide-react";
import toast from "react-hot-toast";
import customerService from "@/services/customerService";
import { getErrorMessage } from "@/services/api";

export default function AddCustomer({ isOpen, onClose, onCustomerAdded }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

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
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      newErrors.name = "Full name must be at least 2 characters";
    }
    if (!formData.email.trim() || !/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address";
    }
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setLoading(true);
      const res = await customerService.createCustomer({
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
      });
      toast.success(res.message || "Customer added successfully");
      onCustomerAdded(res.customer);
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-espresso/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg rounded-2xl border border-line bg-white p-6 shadow-2xl z-10 sm:p-8">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-champagne/15 text-espresso">
              <UserPlus size={20} className="text-champagne" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-espresso">Add New Customer</h3>
              <p className="text-xs text-muted">Register a new client in your patron directory</p>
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

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
              Full Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Lord Sterling"
              className={`mt-1.5 w-full rounded-xl border bg-ivory/30 px-3.5 py-2.5 text-sm text-espresso placeholder:text-muted/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-champagne/40 ${
                errors.name ? "border-rose-400" : "border-line"
              }`}
            />
            {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
              Email Address *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="e.g. sterling@atelier.com"
              className={`mt-1.5 w-full rounded-xl border bg-ivory/30 px-3.5 py-2.5 text-sm text-espresso placeholder:text-muted/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-champagne/40 ${
                errors.email ? "border-rose-400" : "border-line"
              }`}
            />
            {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
              Phone Number *
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="e.g. +91 98765 43210"
              className={`mt-1.5 w-full rounded-xl border bg-ivory/30 px-3.5 py-2.5 text-sm text-espresso placeholder:text-muted/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-champagne/40 ${
                errors.phone ? "border-rose-400" : "border-line"
              }`}
            />
            {errors.phone && <p className="mt-1 text-xs text-rose-500">{errors.phone}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
              Delivery / Billing Address
            </label>
            <textarea
              name="address"
              rows={3}
              value={formData.address}
              onChange={handleChange}
              placeholder="e.g. 42 Savile Row, Mayfair, London"
              className="mt-1.5 w-full rounded-xl border border-line bg-ivory/30 px-3.5 py-2.5 text-sm text-espresso placeholder:text-muted/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-champagne/40"
            />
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
              {loading ? "Adding..." : "Add Customer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
