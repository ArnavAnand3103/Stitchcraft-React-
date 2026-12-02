"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Trash2,
  ArrowLeft,
  Sparkles,
  Layers,
  AlertTriangle,
  Receipt,
  Plus,
} from "lucide-react";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/layout/DashboardLayout";
import fabricService from "@/services/fabricService";
import { getErrorMessage } from "@/services/api";
import { getSelectionColors, getColorSwatchHex } from "@/utils/fabricColors";

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800&auto=format&fit=crop&q=80";

export default function MyFabrics() {
  const [selections, setSelections] = useState([]);
  const [totalCost, setTotalCost] = useState(0);
  const [totalMeters, setTotalMeters] = useState(0);
  const [loading, setLoading] = useState(true);

  // Remove confirmation modal
  const [removeTarget, setRemoveTarget] = useState(null);
  const [isRemoving, setIsRemoving] = useState(false);

  const fetchMySelections = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fabricService.getMySelections();
      setSelections(data.selections || []);
      setTotalCost(data.totalCost || 0);
      setTotalMeters(data.totalMeters || 0);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMySelections();
  }, [fetchMySelections]);

  const handleRemove = async () => {
    if (!removeTarget) return;
    try {
      setIsRemoving(true);
      await fabricService.deleteSelection(removeTarget._id);
      toast.success("Fabric removed from your selections");
      setRemoveTarget(null);
      fetchMySelections();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsRemoving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header with back button */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/fabrics"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-espresso transition-colors mb-2"
            >
              <ArrowLeft size={14} />
              <span>Back to Fabric Catalog</span>
            </Link>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
              My Selected Fabrics
            </h1>
            <p className="mt-1 text-sm text-muted">
              Review and manage fabrics chosen for your bespoke tailoring appointments.
            </p>
          </div>

          <Link
            href="/fabrics"
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-2.5 text-xs font-semibold text-espresso shadow-xs hover:border-champagne hover:bg-champagne/10 transition-all self-start sm:self-auto"
          >
            <Plus size={16} />
            <span>Browse More Fabrics</span>
          </Link>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-champagne border-t-transparent" />
            <p className="mt-3 text-xs text-muted">Retrieving your selected fabrics from MongoDB...</p>
          </div>
        ) : selections.length === 0 ? (
          <div className="rounded-2xl border border-line bg-white p-16 text-center shadow-soft max-w-lg mx-auto">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-champagne/15 text-espresso">
              <ShoppingBag size={28} className="text-champagne" />
            </div>
            <h3 className="mt-4 font-serif text-xl font-bold text-espresso">
              No Fabrics Selected Yet
            </h3>
            <p className="mt-2 text-sm text-muted leading-relaxed">
              Explore our collection of Egyptian cottons, mulberry silks, and fine linens to select fabrics for your custom garments.
            </p>
            <div className="mt-6">
              <Link
                href="/fabrics"
                className="inline-flex items-center gap-2 rounded-xl bg-champagne px-6 py-3 text-sm font-semibold text-white shadow-soft transition-all hover:bg-champagne/90"
              >
                <span>Browse Fabric Catalog</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Left 2 Cols: Selected Items List */}
            <div className="space-y-4 lg:col-span-2">
              {selections.map((item) => {
                const fabric = item.fabricId || {};
                return (
                  <div
                    key={item._id}
                    className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft transition-all hover:border-champagne sm:flex-row sm:items-center sm:justify-between"
                  >
                    {/* Thumbnail & Basic Info */}
                    <div className="flex items-center gap-4">
                      <img
                        src={fabric.imageUrl || DEFAULT_IMAGE}
                        alt={fabric.name || "Fabric"}
                        onError={(e) => {
                          e.currentTarget.src = DEFAULT_IMAGE;
                        }}
                        className="h-20 w-20 rounded-xl object-cover border border-line shadow-xs flex-shrink-0"
                      />

                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="rounded-full bg-champagne/15 px-2.5 py-0.5 text-xs font-semibold text-espresso">
                            {fabric.category || "Fabric"}
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {getSelectionColors(item, fabric).map((col) => (
                              <span
                                key={col}
                                className="inline-flex items-center gap-1 rounded-full border border-line bg-ivory/70 px-2 py-0.5 text-[11px] font-medium text-espresso"
                              >
                                <span
                                  className="h-2.5 w-2.5 rounded-full border border-line shrink-0"
                                  style={{ backgroundColor: getColorSwatchHex(col) }}
                                />
                                <span>{col}</span>
                              </span>
                            ))}
                          </div>
                        </div>

                        <h3 className="font-serif text-lg font-bold text-espresso">
                          {fabric.name || "Custom Fabric"}
                        </h3>

                        <p className="text-xs text-muted mt-1">
                          Rate: ₹{Number(item.pricePerMeter || fabric.pricePerMeter || 0).toFixed(2)} / meter
                        </p>

                        {item.notes && (
                          <p className="text-xs text-muted italic mt-1">
                            Note: "{item.notes}"
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Quantity, Total & Remove Action */}
                    <div className="flex items-center justify-between border-t border-line pt-3 sm:border-0 sm:pt-0 sm:flex-col sm:items-end gap-2">
                      <div className="text-left sm:text-right">
                        <span className="text-xs text-muted block">Selected Length</span>
                        <span className="font-serif text-base font-bold text-espresso">
                          {item.quantity} meters
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="text-xs text-muted block">Total Price</span>
                        <span className="font-serif text-xl font-bold text-champagne">
                          ₹{Number(item.totalPrice).toFixed(2)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setRemoveTarget(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted transition-colors hover:bg-red-50 hover:text-red-600"
                        title="Remove Selection"
                      >
                        <Trash2 size={14} />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Col: Summary Card */}
            <div className="lg:col-span-1">
              <div className="sticky top-6 rounded-2xl border border-line bg-white p-6 shadow-soft space-y-6">
                <div className="flex items-center gap-3 border-b border-line pb-4">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-champagne/15 text-espresso">
                    <Receipt size={20} className="text-champagne" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-bold text-espresso">
                      Selection Summary
                    </h3>
                    <p className="text-xs text-muted">
                      Estimated material cost
                    </p>
                  </div>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-muted">
                    <span>Fabrics Selected</span>
                    <span className="font-semibold text-espresso">{selections.length} items</span>
                  </div>

                  <div className="flex justify-between text-muted">
                    <span>Total Length</span>
                    <span className="font-semibold text-espresso">{totalMeters} meters</span>
                  </div>

                  <div className="border-t border-line pt-3 flex justify-between items-baseline">
                    <span className="font-serif text-base font-bold text-espresso">
                      Total Estimated Cost
                    </span>
                    <span className="font-serif text-2xl font-bold text-champagne">
                      ₹{totalCost.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl bg-ivory p-3.5 text-xs text-muted leading-relaxed">
                  <p>
                    These selected textiles are saved to your account and will be linked directly to your upcoming stitch bookings.
                  </p>
                </div>

                <Link
                  href="/fabrics"
                  className="block w-full text-center rounded-xl bg-espresso py-3 text-xs font-semibold text-white transition-all hover:bg-espresso/90 shadow-sm"
                >
                  Continue Selecting Fabrics
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ─── REMOVE CONFIRMATION MODAL ─────────────────────────────────────── */}
        {removeTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl text-center animate-fade-in">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <Trash2 size={24} />
              </div>
              <h3 className="mt-4 font-serif text-lg font-bold text-espresso">
                Remove Fabric Selection?
              </h3>
              <p className="mt-2 text-xs text-muted leading-relaxed">
                Remove <strong>{removeTarget.fabricId?.name || "this fabric"}</strong> ({removeTarget.quantity}m) from your selected fabrics list?
              </p>

              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setRemoveTarget(null)}
                  className="flex-1 rounded-xl border border-line py-2.5 text-sm font-semibold text-muted hover:bg-ivory"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleRemove}
                  disabled={isRemoving}
                  className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white shadow-md shadow-red-600/25 hover:bg-red-700 disabled:opacity-60"
                >
                  {isRemoving ? "Removing..." : "Remove"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

