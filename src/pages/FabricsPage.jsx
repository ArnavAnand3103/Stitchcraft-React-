"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  Layers,
  ShoppingBag,
  Eye,
  Check,
  RotateCcw,
  AlertCircle,
  X,
  Plus,
  Minus,
  Sparkles,
  ArrowRight,
  Palette,
} from "lucide-react";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/layout/DashboardLayout";
import fabricService from "@/services/fabricService";
import { getErrorMessage } from "@/services/api";
import { PRESET_FABRIC_COLORS, getColorSwatchHex } from "@/utils/fabricColors";

const CATEGORIES = ["All", "Cotton", "Silk", "Linen", "Denim", "Polyester", "Other"];
const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800&auto=format&fit=crop&q=80";

export default function FabricCatalog() {
  const [fabrics, setFabrics] = useState([]);
  const [availableColors, setAvailableColors] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedColor, setSelectedColor] = useState("All");
  const [loading, setLoading] = useState(true);

  // Selected fabrics count for header badge
  const [myCount, setMyCount] = useState(0);

  // Modal states for View Details / Select
  const [activeFabric, setActiveFabric] = useState(null);
  const [chosenColors, setChosenColors] = useState([]);
  const [customColorName, setCustomColorName] = useState("");
  const [customColorHex, setCustomColorHex] = useState("#B89A68");
  const [customHexLookup, setCustomHexLookup] = useState({});
  const [quantity, setQuantity] = useState(2.0);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch my selections count
  const fetchMyCount = useCallback(async () => {
    try {
      const data = await fabricService.getMySelections();
      setMyCount(data.count || 0);
    } catch {
      // ignore silent error on badge
    }
  }, []);

  // Fetch fabrics
  const fetchFabrics = useCallback(async (q = "", cat = "All", col = "All") => {
    try {
      setLoading(true);
      const params = {};
      if (q.trim()) params.search = q.trim();
      if (cat && cat !== "All") params.category = cat;
      if (col && col !== "All") params.color = col;

      const data = await fabricService.getFabrics(params);
      setFabrics(data.fabrics || []);
      if (data.availableColors) {
        setAvailableColors(data.availableColors);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFabrics("", "All", "All");
    fetchMyCount();
  }, [fetchFabrics, fetchMyCount]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFabrics(search, category, selectedColor);
    }, 300);
    return () => clearTimeout(timer);
  }, [search, category, selectedColor, fetchFabrics]);

  // Open modal
  const handleOpenDetails = (fabric, defaultQty = 2.0) => {
    setActiveFabric(fabric);
    const defaultCol = fabric.color ? String(fabric.color).trim() : "";
    setChosenColors(defaultCol ? [defaultCol] : []);
    setCustomColorName("");
    setCustomColorHex("#B89A68");
    // If available stock is less than 2, set to min(available, 1)
    const initialQty = fabric.availableQuantity < 2 ? Math.min(fabric.availableQuantity, 1) : defaultQty;
    setQuantity(initialQty > 0 ? initialQty : 1);
    setNotes("");
  };

  // Toggle preset or existing color in multi-select list
  const toggleColorChoice = (colorName) => {
    const trimmed = String(colorName || "").trim();
    if (!trimmed) return;
    setChosenColors((prev) => {
      const exists = prev.some((c) => c.toLowerCase() === trimmed.toLowerCase());
      if (exists) {
        return prev.filter((c) => c.toLowerCase() !== trimmed.toLowerCase());
      }
      return [...prev, trimmed];
    });
  };

  // Add custom color from palette picker or text input
  const handleAddCustomColor = () => {
    const label = customColorName.trim() || customColorHex.toUpperCase();
    if (!label) return;
    const exists = chosenColors.some((c) => c.toLowerCase() === label.toLowerCase());
    if (exists) {
      toast.error(`${label} is already selected`);
      return;
    }
    setCustomHexLookup((prev) => ({
      ...prev,
      [label.toLowerCase()]: customColorHex,
    }));
    setChosenColors((prev) => [...prev, label]);
    setCustomColorName("");
  };

  const resolveColorHex = (colorName) => {
    const key = String(colorName || "").trim().toLowerCase();
    return customHexLookup[key] || getColorSwatchHex(colorName);
  };

  // Quantity controls
  const handleIncrease = () => {
    if (!activeFabric) return;
    const next = Number((quantity + 0.5).toFixed(1));
    if (next <= activeFabric.availableQuantity) {
      setQuantity(next);
    } else {
      toast.error(`Only ${activeFabric.availableQuantity}m available in stock`);
    }
  };

  const handleDecrease = () => {
    const next = Number((quantity - 0.5).toFixed(1));
    if (next >= 0.5) {
      setQuantity(next);
    }
  };

  // Live total price calculation
  const calculatedTotal = activeFabric
    ? Number((activeFabric.pricePerMeter * quantity).toFixed(2))
    : 0;

  // Confirm selection
  const handleConfirmSelection = async () => {
    if (!activeFabric) return;
    if (chosenColors.length === 0) {
      toast.error("Please choose at least one color for this fabric");
      return;
    }
    if (quantity <= 0) {
      toast.error("Please select a quantity greater than 0");
      return;
    }
    if (quantity > activeFabric.availableQuantity) {
      toast.error(`Cannot select more than ${activeFabric.availableQuantity} meters in stock`);
      return;
    }

    try {
      setIsSubmitting(true);
      await fabricService.createSelection({
        fabricId: activeFabric._id,
        quantity,
        selectedColors: chosenColors,
        selectedColor: chosenColors.join(", "),
        notes,
      });
      toast.success(
        `${activeFabric.name} — ${chosenColors.join(", ")} (${quantity}m) added to your selected fabrics!`
      );
      setActiveFabric(null);
      fetchMyCount();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header with Title & My Selections link */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-champagne/15 px-3 py-1 text-xs font-semibold text-espresso mb-2">
              <Sparkles size={13} className="text-champagne" />
              <span>Atelier Curated Textiles</span>
            </div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
              Fabric Selection
            </h1>
            <p className="mt-1 text-sm text-muted">
              Browse premium weaves and select fabrics for your custom garments.
            </p>
          </div>

          <Link
            href="/my-fabrics"
            className="inline-flex items-center gap-2.5 rounded-xl bg-champagne px-5 py-3 text-sm font-semibold text-white shadow-soft transition-all hover:bg-champagne/90 active:scale-[0.99] self-start sm:self-auto"
          >
            <ShoppingBag size={18} />
            <span>My Selected Fabrics</span>
            {myCount > 0 && (
              <span className="grid h-5 min-w-[20px] place-items-center rounded-full bg-espresso px-1.5 text-xs font-bold text-white">
                {myCount}
              </span>
            )}
          </Link>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search
                size={18}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by fabric name, weave, color..."
                className="w-full rounded-xl border border-line bg-ivory/50 py-2.5 pl-10 pr-4 text-sm text-espresso placeholder-muted transition-all focus:border-champagne focus:bg-white focus:outline-none focus:ring-2 focus:ring-champagne/20"
              />
            </div>

            {/* Category Filter */}
            <div className="relative min-w-[150px]">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full appearance-none rounded-xl border border-line bg-ivory/50 py-2.5 pl-4 pr-8 text-sm text-espresso transition-all focus:border-champagne focus:bg-white focus:outline-none focus:ring-2 focus:ring-champagne/20"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "All" ? "All Categories" : cat}
                  </option>
                ))}
              </select>
              <Filter
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
              />
            </div>

            {/* Color Filter */}
            <div className="relative min-w-[140px]">
              <select
                value={selectedColor}
                onChange={(e) => setSelectedColor(e.target.value)}
                className="w-full appearance-none rounded-xl border border-line bg-ivory/50 py-2.5 pl-4 pr-8 text-sm text-espresso transition-all focus:border-champagne focus:bg-white focus:outline-none focus:ring-2 focus:ring-champagne/20"
              >
                <option value="All">All Colors</option>
                {availableColors.map((col) => (
                  <option key={col} value={col}>
                    {col}
                  </option>
                ))}
              </select>
              <Filter
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategory("All");
              setSelectedColor("All");
              fetchFabrics("", "All", "All");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2.5 text-xs font-semibold text-muted transition-all hover:border-champagne hover:text-espresso"
          >
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
        </div>

        {/* Product Cards Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-champagne border-t-transparent" />
            <p className="mt-3 text-xs text-muted">Curating textile collection from MongoDB...</p>
          </div>
        ) : fabrics.length === 0 ? (
          <div className="rounded-2xl border border-line bg-white p-16 text-center shadow-soft">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-ivory text-muted">
              <Layers size={28} />
            </div>
            <h3 className="mt-4 font-serif text-xl font-bold text-espresso">No Fabrics Found</h3>
            <p className="mt-1 text-sm text-muted">
              No fabrics match your search query or filters. Try adjusting your search keywords.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {fabrics.map((fabric) => {
              const isOutOfStock = fabric.availableQuantity <= 0;
              return (
                <div
                  key={fabric._id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-champagne hover:shadow-md"
                >
                  {/* Fabric Image Container */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-ivory">
                    <img
                      src={fabric.imageUrl || DEFAULT_IMAGE}
                      alt={fabric.name}
                      onError={(e) => {
                        e.currentTarget.src = DEFAULT_IMAGE;
                      }}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Top Badges */}
                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-white/95 backdrop-blur-xs px-2.5 py-1 text-xs font-semibold text-espresso shadow-xs">
                        {fabric.category}
                      </span>
                    </div>

                    <div className="absolute right-3 top-3">
                      {isOutOfStock ? (
                        <span className="rounded-full bg-red-600/90 backdrop-blur-xs px-2.5 py-1 text-xs font-semibold text-white shadow-xs">
                          Out of Stock
                        </span>
                      ) : fabric.availableQuantity <= 20 ? (
                        <span className="rounded-full bg-amber-600/90 backdrop-blur-xs px-2.5 py-1 text-xs font-semibold text-white shadow-xs">
                          {fabric.availableQuantity}m left
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-600/90 backdrop-blur-xs px-2.5 py-1 text-xs font-semibold text-white shadow-xs">
                          In Stock ({fabric.availableQuantity}m)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="flex flex-1 flex-col p-5">
                    {/* Color pill */}
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className="h-3 w-3 rounded-full border border-line shadow-xs flex-shrink-0"
                        style={{ backgroundColor: getColorSwatchHex(fabric.color) }}
                      />
                      <span className="text-xs font-medium text-muted">{fabric.color}</span>
                    </div>

                    {/* Fabric Name */}
                    <h3 className="font-serif text-lg font-bold text-espresso group-hover:text-champagne transition-colors">
                      {fabric.name}
                    </h3>

                    {/* Description */}
                    <p className="mt-1.5 text-xs text-muted line-clamp-2 leading-relaxed flex-1">
                      {fabric.description || "High quality textile suited for tailored apparel."}
                    </p>

                    {/* Price & Action Buttons */}
                    <div className="mt-4 pt-4 border-t border-line flex items-center justify-between gap-3">
                      <div>
                        <span className="text-xs text-muted block leading-none">Price per meter</span>
                        <span className="font-serif text-xl font-bold text-espresso">
                          ₹{Number(fabric.pricePerMeter).toFixed(2)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenDetails(fabric)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-xs font-semibold text-espresso transition-colors hover:border-champagne hover:bg-champagne/10"
                        >
                          <Eye size={14} />
                          <span>Details</span>
                        </button>

                        <button
                          type="button"
                          disabled={isOutOfStock}
                          onClick={() => handleOpenDetails(fabric)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-champagne px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-champagne/90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Check size={14} />
                          <span>Select</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ─── FABRIC DETAILS & SELECTION MODAL ──────────────────────────────── */}
        {activeFabric && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/50 p-4 backdrop-blur-xs animate-fade-in">
            <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-xl">
              {/* Modal Header */}
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-ivory">
                <img
                  src={activeFabric.imageUrl || DEFAULT_IMAGE}
                  alt={activeFabric.name}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setActiveFabric(null)}
                  className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-espresso shadow-md hover:bg-white transition-colors"
                >
                  <X size={18} />
                </button>
                <div className="absolute bottom-3 left-3 flex gap-2">
                  <span className="rounded-full bg-espresso/90 backdrop-blur-xs px-3 py-1 text-xs font-semibold text-white">
                    {activeFabric.category}
                  </span>
                  <span className="rounded-full bg-white/95 backdrop-blur-xs px-3 py-1 text-xs font-semibold text-espresso">
                    {activeFabric.color}
                  </span>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-5">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-espresso">
                    {activeFabric.name}
                  </h2>
                  <p className="mt-1 text-sm text-muted leading-relaxed">
                    {activeFabric.description || "Premium fabric from our bespoke tailoring collection."}
                  </p>
                </div>

                {/* Specs overview */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-line bg-ivory/50 p-3 text-center">
                    <span className="text-xs text-muted block">Price / Meter</span>
                    <span className="font-serif text-lg font-bold text-espresso">
                      ₹{Number(activeFabric.pricePerMeter).toFixed(2)}
                    </span>
                  </div>
                  <div className="rounded-xl border border-line bg-ivory/50 p-3 text-center">
                    <span className="text-xs text-muted block">Available Stock</span>
                    <span className="font-serif text-lg font-bold text-emerald-700">
                      {activeFabric.availableQuantity} m
                    </span>
                  </div>
                  <div className="col-span-2 sm:col-span-1 rounded-xl border border-line bg-ivory/50 p-3 text-center">
                    <span className="text-xs text-muted block">Chosen Color(s)</span>
                    <span className="font-serif text-sm font-bold text-espresso line-clamp-2">
                      {chosenColors.length > 0 ? chosenColors.join(", ") : "Select below"}
                    </span>
                  </div>
                </div>

                {/* Color Palette & Multi-Color Selection */}
                <div className="rounded-2xl border border-line bg-ivory/40 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Palette size={15} className="text-champagne" />
                      <h4 className="text-sm font-semibold text-espresso">
                        Choose Fabric Color(s)
                      </h4>
                    </div>
                    <span className="text-[11px] font-medium text-muted">
                      Select one or multiple shades
                    </span>
                  </div>

                  {/* Selected Color Chips */}
                  {chosenColors.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {chosenColors.map((col) => (
                        <span
                          key={col}
                          className="inline-flex items-center gap-1.5 rounded-full border border-champagne bg-white px-2.5 py-1 text-xs font-semibold text-espresso shadow-xs"
                        >
                          <span
                            className="h-3 w-3 rounded-full border border-line shrink-0"
                            style={{ backgroundColor: resolveColorHex(col) }}
                          />
                          <span>{col}</span>
                          <button
                            type="button"
                            onClick={() => toggleColorChoice(col)}
                            title={`Remove ${col}`}
                            className="text-muted hover:text-red-600 transition-colors"
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Preset Swatch Palette */}
                  <div className="flex flex-wrap gap-2">
                    {(() => {
                      const fabricDefault = activeFabric.color?.trim();
                      const palette = [
                        ...(fabricDefault &&
                        !PRESET_FABRIC_COLORS.some(
                          (p) => p.name.toLowerCase() === fabricDefault.toLowerCase()
                        )
                          ? [{ name: fabricDefault, hex: getColorSwatchHex(fabricDefault) }]
                          : []),
                        ...PRESET_FABRIC_COLORS.filter(
                          (p) => p.name !== "Jet Black"
                        ),
                      ];

                      return palette.map((swatch) => {
                        const isSelected = chosenColors.some(
                          (c) => c.toLowerCase() === swatch.name.toLowerCase()
                        );
                        return (
                          <button
                            key={swatch.name}
                            type="button"
                            onClick={() => toggleColorChoice(swatch.name)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all ${
                              isSelected
                                ? "border-champagne bg-champagne/15 text-espresso ring-1 ring-champagne"
                                : "border-line bg-white text-muted hover:border-champagne/60 hover:text-espresso"
                            }`}
                          >
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-line shrink-0"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <span>{swatch.name}</span>
                            {isSelected && <Check size={11} className="text-champagne" />}
                          </button>
                        );
                      });
                    })()}
                  </div>

                  {/* Custom Color Picker Palette */}
                  <div className="flex flex-col sm:flex-row gap-2 pt-1 border-t border-line/70">
                    <label
                      className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium text-espresso cursor-pointer hover:border-champagne"
                      title="Pick custom color shade"
                    >
                      <input
                        type="color"
                        value={customColorHex}
                        onChange={(e) => setCustomColorHex(e.target.value)}
                        className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                      />
                      <span className="text-[11px] text-muted uppercase font-mono">
                        {customColorHex}
                      </span>
                    </label>
                    <input
                      type="text"
                      value={customColorName}
                      onChange={(e) => setCustomColorName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddCustomColor();
                        }
                      }}
                      placeholder="Custom color name (e.g. Sage Green)"
                      className="flex-1 rounded-xl border border-line bg-white px-3.5 py-2 text-xs text-espresso focus:border-champagne focus:outline-none focus:ring-2 focus:ring-champagne/20"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomColor}
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-espresso px-3.5 py-2 text-xs font-semibold text-white hover:bg-espresso/90 transition-colors"
                    >
                      <Plus size={13} />
                      <span>Add Color</span>
                    </button>
                  </div>
                </div>

                {/* Quantity selection */}
                <div className="rounded-2xl border border-champagne/40 bg-champagne/5 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-espresso">
                        Select Length (Meters)
                      </h4>
                      <p className="text-xs text-muted">
                        Max available: {activeFabric.availableQuantity}m
                      </p>
                    </div>

                    {/* Stepper */}
                    <div className="flex items-center gap-2 rounded-xl border border-line bg-white p-1 shadow-xs">
                      <button
                        type="button"
                        onClick={handleDecrease}
                        disabled={quantity <= 0.5}
                        className="grid h-8 w-8 place-items-center rounded-lg text-espresso hover:bg-ivory disabled:opacity-30"
                      >
                        <Minus size={14} />
                      </button>
                      <input
                        type="number"
                        min="0.5"
                        max={activeFabric.availableQuantity}
                        step="0.5"
                        value={quantity}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          if (!isNaN(val)) setQuantity(val);
                        }}
                        className="w-14 text-center font-serif text-base font-bold text-espresso focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleIncrease}
                        disabled={quantity >= activeFabric.availableQuantity}
                        className="grid h-8 w-8 place-items-center rounded-lg text-espresso hover:bg-ivory disabled:opacity-30"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Total price calculation card */}
                  <div className="flex items-center justify-between border-t border-champagne/30 pt-3">
                    <span className="text-xs font-semibold text-muted uppercase tracking-wider">
                      Calculated Total Price ({quantity}m × ₹{activeFabric.pricePerMeter})
                    </span>
                    <span className="font-serif text-2xl font-bold text-champagne">
                      ₹{calculatedTotal.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Optional Fitting Notes */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Special Stitching Notes <span className="text-xs font-normal lowercase">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. For double-breasted suit jacket..."
                    className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm text-espresso transition-all focus:border-champagne focus:outline-none focus:ring-2 focus:ring-champagne/20"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveFabric(null)}
                    className="rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-muted hover:bg-ivory hover:text-espresso"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    disabled={isSubmitting || quantity > activeFabric.availableQuantity || quantity <= 0}
                    onClick={handleConfirmSelection}
                    className="inline-flex items-center gap-2 rounded-xl bg-champagne px-6 py-2.5 text-sm font-semibold text-white shadow-soft transition-all hover:bg-champagne/90 disabled:opacity-50"
                  >
                    <ShoppingBag size={16} />
                    <span>{isSubmitting ? "Saving..." : "Confirm & Save Selection"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

