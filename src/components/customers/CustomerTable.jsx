"use client";

import { Eye, Pencil, Trash2 } from "lucide-react";

export default function CustomerTable({
  customers = [],
  loading = false,
  onView,
  onEdit,
  onDelete,
}) {
  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-line bg-white shadow-soft">
        <div className="flex items-center gap-3 text-muted">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-champagne border-t-transparent" />
          <span className="text-sm">Loading customer directory...</span>
        </div>
      </div>
    );
  }

  if (customers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-white py-16 text-center shadow-soft">
        <div className="grid h-14 w-14 place-items-center rounded-full bg-ivory text-muted">
          <Eye size={24} className="text-champagne" />
        </div>
        <h3 className="mt-4 font-serif text-lg font-bold text-espresso">No Customers Found</h3>
        <p className="mt-1 text-sm text-muted max-w-sm">
          No customer records match your query, or your directory is currently empty.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-espresso">
          <thead className="border-b border-line bg-[#FAF8F5] text-xs font-semibold text-muted uppercase tracking-wider">
            <tr>
              <th scope="col" className="px-6 py-4">Customer Name</th>
              <th scope="col" className="px-6 py-4">Email</th>
              <th scope="col" className="px-6 py-4">Phone</th>
              <th scope="col" className="px-6 py-4">Registration Date</th>
              <th scope="col" className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {customers.map((c) => (
              <tr key={c._id} className="transition-colors hover:bg-ivory/50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="grid h-8 w-8 place-items-center rounded-full bg-champagne/15 text-xs font-bold text-espresso">
                      {c.name ? c.name.charAt(0).toUpperCase() : "C"}
                    </div>
                    <span className="font-semibold text-espresso">{c.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-muted">{c.email}</td>
                <td className="px-6 py-4 text-muted">{c.phone || "—"}</td>
                <td className="px-6 py-4 text-muted">{formatDate(c.createdAt)}</td>
                <td className="px-6 py-4 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onView(c)}
                      aria-label="View customer details"
                      className="rounded-lg p-1.5 text-muted hover:bg-ivory hover:text-espresso transition-colors"
                    >
                      <Eye size={17} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(c)}
                      aria-label="Edit customer"
                      className="rounded-lg p-1.5 text-muted hover:bg-ivory hover:text-espresso transition-colors"
                    >
                      <Pencil size={17} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(c)}
                      aria-label="Delete customer"
                      className="rounded-lg p-1.5 text-muted hover:bg-rose-50 hover:text-rose-600 transition-colors"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
