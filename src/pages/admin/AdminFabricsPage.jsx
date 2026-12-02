"use client";
import { useState, useEffect, useCallback } from "react";
import {
  Layers,
  ShoppingBag,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  AlertTriangle,
  RotateCcw,
  Package,
  Boxes,
  X,
  Save,
  Image as ImageIcon,
  User,
  Calendar,
  Receipt,
  Users,
  ShieldAlert,
} from "lucide-react";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/layout/DashboardLayout";
import fabricService from "@/services/fabricService";
import { getErrorMessage } from "@/services/api";
import { useAuth } from "@/components/providers/AuthProvider";
import { getSelectionColors, getColorSwatchHex } from "@/utils/fabricColors";

const CATEGORIES = ["All", "Cotton", "Silk", "Linen", "Denim", "Polyester", "Other"];
const FORM_CATEGORIES = ["Cotton", "Silk", "Linen", "Denim", "Polyester", "Other"];

const DEFAULT_IMAGE_PLACEHOLDER =
  "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800&auto=format&fit=crop&q=80";

const initialForm = {
  name: "",
  category: "Cotton",
  color: "",
  description: "",
  pricePerMeter: "",
  availableQuantity: "",
  imageUrl: "",
};

export default function FabricManagement() {
  const { user } = useAuth();

  // Active top tab: "catalog" or "selections"
  const [activeAdminTab, setActiveAdminTab] = useState("catalog");

  // Catalog State
  const [fabrics, setFabrics] = useState([]);
  const [stats, setStats] = useState({
    totalFabrics: 0,
    categoriesCount: 0,
    totalMetersInStock: 0,
    inStockFabrics: 0,
  });
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);

  // Customer Selections State
  const [selections, setSelections] = useState([]);
  const [selectionStats, setSelectionStats] = useState({
    totalRevenue: 0,
    totalMetersSelected: 0,
    uniqueCustomers: 0,
    count: 0,
  });
  const [selectionsSearch, setSelectionsSearch] = useState("");
  const [selectionsLoading, setSelectionsLoading] = useState(true);

  // Modal states for Fabric Catalog
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingFabric, setEditingFabric] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Modal state for removing a customer selection
  const [deleteSelectionTarget, setDeleteSelectionTarget] = useState(null);
  const [isDeletingSelection, setIsDeletingSelection] = useState(false);

  // Fetch stats from MongoDB
  const fetchStats = useCallback(async () => {
    try {
      setStatsLoading(true);
      const data = await fabricService.getStats();
      setStats(data);
    } catch (err) {
      console.error("Failed to load fabric stats:", err);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Fetch fabrics from MongoDB
  const fetchFabrics = useCallback(async (q = "", cat = "All") => {
    try {
      setLoading(true);
      const params = {};
      if (q.trim()) params.search = q.trim();
      if (cat && cat !== "All") params.category = cat;
      const data = await fabricService.getFabrics(params);
      setFabrics(data.fabrics || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch all customer selections
  const fetchAllSelections = useCallback(async () => {
    try {
      setSelectionsLoading(true);
      const data = await fabricService.getAllSelections();
      setSelections(data.selections || []);
      setSelectionStats({
        totalRevenue: data.totalRevenue || 0,
        totalMetersSelected: data.totalMetersSelected || 0,
        uniqueCustomers: data.uniqueCustomers || 0,
        count: data.count || 0,
      });
    } catch (err) {
      console.error("Failed to load customer fabric selections:", err);
    } finally {
      setSelectionsLoading(false);
    }
  }, []);

  // Initial load & live updates
  useEffect(() => {
    if (user?.role === "tailor") {
      fetchStats();
      fetchFabrics("", "All");
      fetchAllSelections();

      const onFocus = () => {
        fetchStats();
        fetchAllSelections();
      };
      window.addEventListener("focus", onFocus);

      return () => {
        window.removeEventListener("focus", onFocus);
      };
    }
  }, [fetchStats, fetchFabrics, fetchAllSelections, user]);

  // Debounced search for catalog
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFabrics(search, categoryFilter);
    }, 300);
    return () => clearTimeout(timer);
  }, [search, categoryFilter, fetchFabrics]);

  // Filtered customer selections by search
  const filteredSelections = selections.filter((item) => {
    if (!selectionsSearch.trim()) return true;
    const term = selectionsSearch.toLowerCase();
    const custName = item.userId?.name || item.customerId?.name || "";
    const custEmail = item.userId?.email || item.customerId?.email || "";
    const fabricName = item.fabricId?.name || "";
    const fabricCat = item.fabricId?.category || "";
    const chosenCols = getSelectionColors(item, item.fabricId).join(" ");
    return (
      custName.toLowerCase().includes(term) ||
      custEmail.toLowerCase().includes(term) ||
      fabricName.toLowerCase().includes(term) ||
      fabricCat.toLowerCase().includes(term) ||
      chosenCols.toLowerCase().includes(term)
    );
  });

  // Open add form
  const handleOpenAdd = () => {
    setEditingFabric(null);
    setFormData(initialForm);
    setFormError("");
    setIsFormOpen(true);
  };

  // Open edit form
  const handleOpenEdit = (fabric) => {
    setEditingFabric(fabric);
    setFormData({
      name: fabric.name || "",
      category: fabric.category || "Cotton",
      color: fabric.color || "",
      description: fabric.description || "",
      pricePerMeter: fabric.pricePerMeter ?? "",
      availableQuantity: fabric.availableQuantity ?? "",
      imageUrl: fabric.imageUrl || "",
    });
    setFormError("");
    setIsFormOpen(true);
  };

  // Handle form change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Submit Add / Edit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!formData.name.trim() || formData.name.trim().length < 2) {
      setFormError("Fabric name must be at least 2 characters.");
      return;
    }
    if (!formData.color.trim()) {
      setFormError("Fabric color is required.");
      return;
    }
    const price = Number(formData.pricePerMeter);
    if (isNaN(price) || price < 0) {
      setFormError("Price per meter must be a valid positive number.");
      return;
    }
    const qty = Number(formData.availableQuantity);
    if (isNaN(qty) || qty < 0) {
      setFormError("Available quantity must be a valid positive number.");
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        name: formData.name.trim(),
        category: formData.category,
        color: formData.color.trim(),
        description: formData.description.trim(),
        pricePerMeter: price,
        availableQuantity: qty,
        imageUrl: formData.imageUrl.trim(),
      };

      if (editingFabric) {
        await fabricService.updateFabric(editingFabric._id, payload);
        toast.success("Fabric updated successfully");
      } else {
        await fabricService.createFabric(payload);
        toast.success("Fabric added to catalog successfully");
      }

      setIsFormOpen(false);
      fetchFabrics(search, categoryFilter);
      fetchStats();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Confirm delete fabric
  const handleDeleteFabric = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await fabricService.deleteFabric(deleteTarget._id);
      toast.success("Fabric removed from catalog");
      setDeleteTarget(null);
      fetchFabrics(search, categoryFilter);
      fetchStats();
      fetchAllSelections();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  // Confirm delete customer selection
  const handleDeleteSelection = async () => {
    if (!deleteSelectionTarget) return;
    try {
      setIsDeletingSelection(true);
      await fabricService.deleteSelection(deleteSelectionTarget._id);
      toast.success("Customer selection record removed");
      setDeleteSelectionTarget(null);
      fetchAllSelections();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsDeletingSelection(false);
    }
  };

  if (user && user.role !== "tailor") {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="bg-white rounded-2xl shadow-soft p-10 max-w-md text-center">
            <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShieldAlert className="w-8 h-8 text-amber-500" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-espresso mb-3">
              Tailor Access Required
            </h2>
            <p className="text-muted text-sm leading-relaxed">
              Fabric management is restricted to approved Atelier Tailors.
              Please sign in with an approved tailor account to manage fabrics and customer selections.
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
              Fabric Management
            </h1>
            <p className="mt-1 text-sm text-muted">
              Manage atelier textile inventory, pricing, and live customer fabric selections.
            </p>
          </div>

          {activeAdminTab === "catalog" && (
            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition-all hover:bg-blue-700 hover:shadow-lg active:scale-[0.99]"
            >
              <Plus size={18} />
              <span>Add Fabric</span>
            </button>
          )}
        </div>

        {/* Tab Switcher: Catalog vs Customer Selections */}
        <div className="flex border-b border-line">
          <button
            type="button"
            onClick={() => setActiveAdminTab("catalog")}
            className={`inline-flex items-center gap-2 border-b-2 px-6 py-3 text-sm font-semibold transition-colors ${
              activeAdminTab === "catalog"
                ? "border-champagne text-espresso"
                : "border-transparent text-muted hover:text-espresso"
            }`}
          >
            <Layers size={18} />
            <span>Fabric Inventory ({stats.totalFabrics})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveAdminTab("selections");
              fetchAllSelections();
            }}
            className={`inline-flex items-center gap-2 border-b-2 px-6 py-3 text-sm font-semibold transition-colors ${
              activeAdminTab === "selections"
                ? "border-champagne text-espresso"
                : "border-transparent text-muted hover:text-espresso"
            }`}
          >
            <ShoppingBag size={18} />
            <span>Customer Fabric Selections</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                activeAdminTab === "selections"
                  ? "bg-champagne text-white"
                  : "bg-line text-muted"
              }`}
            >
              {selectionStats.count}
            </span>
          </button>
        </div>

        {/* ═════════════════════════════════════════════════════════════════════ */}
        {/* TAB 1: FABRIC CATALOG & INVENTORY                                    */}
        {/* ═════════════════════════════════════════════════════════════════════ */}
        {activeAdminTab === "catalog" && (
          <div className="space-y-6">
            {/* 3 Statistic Cards */}
            <div className="grid gap-5 sm:grid-cols-3">
              {/* Total Fabrics */}
              <div className="rounded-2xl border border-line bg-white p-6 shadow-soft transition-all hover:border-champagne">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Total Fabrics
                  </span>
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
                    <Layers size={20} />
                  </div>
                </div>
                <p className="mt-3 font-serif text-3xl font-bold text-espresso">
                  {statsLoading ? "—" : stats.totalFabrics}
                </p>
                <p className="mt-1 text-xs text-muted">Registered in atelier catalog</p>
              </div>

              {/* Available Stock */}
              <div className="rounded-2xl border border-line bg-white p-6 shadow-soft transition-all hover:border-champagne">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Total Stock
                  </span>
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Boxes size={20} />
                  </div>
                </div>
                <p className="mt-3 font-serif text-3xl font-bold text-espresso">
                  {statsLoading ? "—" : `${stats.totalMetersInStock || 0} m`}
                </p>
                <p className="mt-1 text-xs text-muted">Meters of textile in inventory</p>
              </div>

              {/* Active Categories */}
              <div className="rounded-2xl border border-line bg-white p-6 shadow-soft transition-all hover:border-champagne">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Fabric Categories
                  </span>
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-champagne/15 text-espresso">
                    <Package size={20} className="text-champagne" />
                  </div>
                </div>
                <p className="mt-3 font-serif text-3xl font-bold text-espresso">
                  {statsLoading ? "—" : stats.categoriesCount}
                </p>
                <p className="mt-1 text-xs text-muted">Unique fabric weaves and types</p>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                  <Search
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by fabric name, description, color..."
                    className="w-full rounded-xl border border-line bg-white py-2.5 pl-11 pr-4 text-sm text-espresso placeholder-muted transition-all focus:border-champagne focus:outline-none focus:ring-2 focus:ring-champagne/20"
                  />
                </div>

                {/* Category Filter */}
                <div className="relative min-w-[160px]">
                  <Filter
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                  />
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-line bg-white py-2.5 pl-10 pr-8 text-sm text-espresso transition-all focus:border-champagne focus:outline-none focus:ring-2 focus:ring-champagne/20"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat === "All" ? "All Categories" : cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategoryFilter("All");
                  fetchFabrics("", "All");
                  fetchStats();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-semibold text-muted transition-all hover:border-champagne hover:text-espresso"
              >
                <RotateCcw size={14} />
                <span>Reset</span>
              </button>
            </div>

            {/* Fabrics Table */}
            <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-champagne border-t-transparent" />
                  <p className="mt-3 text-xs text-muted">Loading fabric catalog from MongoDB...</p>
                </div>
              ) : fabrics.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="grid h-16 w-16 place-items-center rounded-2xl bg-ivory text-muted">
                    <Layers size={28} />
                  </div>
                  <h3 className="mt-4 font-serif text-lg font-bold text-espresso">No Fabrics Found</h3>
                  <p className="mt-1 max-w-sm text-xs text-muted">
                    {search || categoryFilter !== "All"
                      ? "No fabric records match your search query or filter."
                      : "Your textile directory is empty. Click '+ Add Fabric' to create your first record."}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-espresso">
                    <thead className="border-b border-line bg-ivory/60 text-xs font-semibold uppercase tracking-wider text-muted">
                      <tr>
                        <th scope="col" className="px-6 py-4">Fabric</th>
                        <th scope="col" className="px-6 py-4">Category</th>
                        <th scope="col" className="px-6 py-4">Color</th>
                        <th scope="col" className="px-6 py-4">Price / Meter</th>
                        <th scope="col" className="px-6 py-4">Stock</th>
                        <th scope="col" className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {fabrics.map((fabric) => (
                        <tr key={fabric._id} className="transition-colors hover:bg-ivory/30">
                          {/* Name & Thumbnail */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={fabric.imageUrl || DEFAULT_IMAGE_PLACEHOLDER}
                                alt={fabric.name}
                                onError={(e) => {
                                  e.currentTarget.src = DEFAULT_IMAGE_PLACEHOLDER;
                                }}
                                className="h-12 w-12 rounded-xl object-cover border border-line shadow-xs flex-shrink-0"
                              />
                              <div>
                                <p className="font-semibold text-espresso">{fabric.name}</p>
                                {fabric.description && (
                                  <p className="text-xs text-muted line-clamp-1 max-w-xs">
                                    {fabric.description}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Category */}
                          <td className="px-6 py-4">
                            <span className="inline-block rounded-full bg-champagne/15 px-3 py-1 text-xs font-semibold text-espresso">
                              {fabric.category}
                            </span>
                          </td>

                          {/* Color */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <span
                                className="h-3 w-3 rounded-full border border-line shadow-xs"
                                style={{ backgroundColor: fabric.color?.toLowerCase() || "#B89A68" }}
                              />
                              <span className="text-xs font-medium text-espresso">{fabric.color}</span>
                            </div>
                          </td>

                          {/* Price per meter */}
                          <td className="px-6 py-4 font-semibold text-espresso">
                            ₹{Number(fabric.pricePerMeter).toFixed(2)}
                            <span className="text-xs font-normal text-muted"> / m</span>
                          </td>

                          {/* Available Stock */}
                          <td className="px-6 py-4">
                            {fabric.availableQuantity <= 0 ? (
                              <span className="inline-block rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700">
                                Out of Stock
                              </span>
                            ) : fabric.availableQuantity <= 20 ? (
                              <span className="inline-block rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                                Low: {fabric.availableQuantity}m
                              </span>
                            ) : (
                              <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                                {fabric.availableQuantity}m available
                              </span>
                            )}
                          </td>

                          {/* Actions */}
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(fabric)}
                                className="rounded-lg p-2 text-muted transition-colors hover:bg-champagne/15 hover:text-espresso"
                                title="Edit Fabric"
                              >
                                <Edit2 size={16} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(fabric)}
                                className="rounded-lg p-2 text-muted transition-colors hover:bg-red-50 hover:text-red-600"
                                title="Delete Fabric"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ═════════════════════════════════════════════════════════════════════ */}
        {/* TAB 2: CUSTOMER FABRIC SELECTIONS (REAL-TIME UPDATED)               */}
        {/* ═════════════════════════════════════════════════════════════════════ */}
        {activeAdminTab === "selections" && (
          <div className="space-y-6">
            {/* 3 Statistic Cards for Selections */}
            <div className="grid gap-5 sm:grid-cols-3">
              {/* Total Customer Selections */}
              <div className="rounded-2xl border border-line bg-white p-6 shadow-soft transition-all hover:border-champagne">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Total Selections
                  </span>
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
                    <ShoppingBag size={20} />
                  </div>
                </div>
                <p className="mt-3 font-serif text-3xl font-bold text-espresso">
                  {selectionsLoading ? "—" : selectionStats.count}
                </p>
                <p className="mt-1 text-xs text-muted">Fabrics chosen by customers</p>
              </div>

              {/* Total Meters Reserved */}
              <div className="rounded-2xl border border-line bg-white p-6 shadow-soft transition-all hover:border-champagne">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Meters Reserved
                  </span>
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-purple-50 text-purple-600">
                    <Boxes size={20} />
                  </div>
                </div>
                <p className="mt-3 font-serif text-3xl font-bold text-espresso">
                  {selectionsLoading ? "—" : `${selectionStats.totalMetersSelected} m`}
                </p>
                <p className="mt-1 text-xs text-muted">Total fabric length selected</p>
              </div>

              {/* Total Estimated Value */}
              <div className="rounded-2xl border border-line bg-white p-6 shadow-soft transition-all hover:border-champagne">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Material Value
                  </span>
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-champagne/15 text-espresso">
                    <Receipt size={20} className="text-champagne" />
                  </div>
                </div>
                <p className="mt-3 font-serif text-3xl font-bold text-champagne">
                  {selectionsLoading ? "—" : `₹${selectionStats.totalRevenue.toFixed(2)}`}
                </p>
                <p className="mt-1 text-xs text-muted">Total value of reserved fabrics</p>
              </div>
            </div>

            {/* Search Bar for selections */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  type="text"
                  value={selectionsSearch}
                  onChange={(e) => setSelectionsSearch(e.target.value)}
                  placeholder="Search by customer name, email, fabric..."
                  className="w-full rounded-xl border border-line bg-white py-2.5 pl-11 pr-4 text-sm text-espresso placeholder-muted transition-all focus:border-champagne focus:outline-none focus:ring-2 focus:ring-champagne/20"
                />
              </div>

              <button
                type="button"
                onClick={fetchAllSelections}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-semibold text-muted transition-all hover:border-champagne hover:text-espresso"
              >
                <RotateCcw size={14} />
                <span>Refresh Selections</span>
              </button>
            </div>

            {/* Customer Selections Table */}
            <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
              {selectionsLoading ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-champagne border-t-transparent" />
                  <p className="mt-3 text-xs text-muted">Loading customer fabric selections from MongoDB...</p>
                </div>
              ) : filteredSelections.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="grid h-16 w-16 place-items-center rounded-2xl bg-ivory text-muted">
                    <ShoppingBag size={28} />
                  </div>
                  <h3 className="mt-4 font-serif text-lg font-bold text-espresso">
                    No Customer Selections Yet
                  </h3>
                  <p className="mt-1 max-w-sm text-xs text-muted">
                    {selectionsSearch
                      ? "No records match your search query."
                      : "When customers select fabrics from their catalog, their selections and reserved lengths appear here in real-time."}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-espresso">
                    <thead className="border-b border-line bg-ivory/60 text-xs font-semibold uppercase tracking-wider text-muted">
                      <tr>
                        <th scope="col" className="px-6 py-4">Customer</th>
                        <th scope="col" className="px-6 py-4">Selected Fabric</th>
                        <th scope="col" className="px-6 py-4">Category / Color</th>
                        <th scope="col" className="px-6 py-4">Length</th>
                        <th scope="col" className="px-6 py-4">Rate & Total</th>
                        <th scope="col" className="px-6 py-4">Date</th>
                        <th scope="col" className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {filteredSelections.map((item) => {
                        const cust = item.userId || item.customerId || {};
                        const fabric = item.fabricId || {};
                        return (
                          <tr key={item._id} className="transition-colors hover:bg-ivory/30">
                            {/* Customer Info */}
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="grid h-10 w-10 place-items-center rounded-xl bg-champagne/15 text-espresso font-semibold text-xs">
                                  {cust.name ? cust.name.charAt(0).toUpperCase() : "C"}
                                </div>
                                <div>
                                  <p className="font-semibold text-espresso">{cust.name || "Customer"}</p>
                                  <p className="text-xs text-muted">{cust.email || "No email"}</p>
                                </div>
                              </div>
                            </td>

                            {/* Fabric Name & Thumbnail */}
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={fabric.imageUrl || DEFAULT_IMAGE_PLACEHOLDER}
                                  alt={fabric.name || "Fabric"}
                                  onError={(e) => {
                                    e.currentTarget.src = DEFAULT_IMAGE_PLACEHOLDER;
                                  }}
                                  className="h-10 w-10 rounded-lg object-cover border border-line shadow-xs flex-shrink-0"
                                />
                                <div>
                                  <p className="font-semibold text-espresso">{fabric.name || "Custom Fabric"}</p>
                                  {item.notes && (
                                    <p className="text-xs text-muted italic line-clamp-1 max-w-xs">
                                      "{item.notes}"
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>

                            {/* Category & Color */}
                            <td className="px-6 py-4">
                              <div className="space-y-1.5">
                                <span className="inline-block rounded-full bg-champagne/15 px-2.5 py-0.5 text-xs font-semibold text-espresso">
                                  {fabric.category || "General"}
                                </span>
                                <div className="flex flex-wrap gap-1">
                                  {getSelectionColors(item, fabric).map((col) => (
                                    <span
                                      key={col}
                                      className="inline-flex items-center gap-1 rounded-full border border-line bg-ivory/60 px-2 py-0.5 text-[11px] font-medium text-espresso"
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
                            </td>

                            {/* Reserved Length */}
                            <td className="px-6 py-4">
                              <span className="font-bold text-espresso">{item.quantity}</span>
                              <span className="text-xs text-muted"> meters</span>
                            </td>

                            {/* Rate & Total Price */}
                            <td className="px-6 py-4">
                              <p className="font-serif font-bold text-champagne text-base">
                                ₹{Number(item.totalPrice).toFixed(2)}
                              </p>
                              <p className="text-xs text-muted">
                                @ ₹{Number(item.pricePerMeter || fabric.pricePerMeter || 0).toFixed(2)} / m
                              </p>
                            </td>

                            {/* Date */}
                            <td className="px-6 py-4 text-xs text-muted">
                              {new Date(item.createdAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </td>

                            {/* Actions */}
                            <td className="px-6 py-4 text-right">
                              <button
                                type="button"
                                onClick={() => setDeleteSelectionTarget(item)}
                                className="rounded-lg p-2 text-muted transition-colors hover:bg-red-50 hover:text-red-600"
                                title="Remove customer selection"
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ─── ADD / EDIT MODAL FOR CATALOG ─────────────────────────────────── */}
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-xl animate-fade-in">
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-6 py-4">
                <div>
                  <h3 className="font-serif text-lg font-bold text-espresso">
                    {editingFabric ? "Edit Fabric" : "Add New Fabric"}
                  </h3>
                  <p className="text-xs text-muted">
                    {editingFabric
                      ? "Update textile specifications and available meters."
                      : "Fill in the textile details to add it to the live catalog."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-lg p-1 text-muted hover:bg-ivory hover:text-espresso transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {formError && (
                  <div className="rounded-xl bg-red-50 p-3 text-xs text-red-700 flex items-center gap-2">
                    <AlertTriangle size={16} className="flex-shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Fabric Name */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Fabric Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Egyptian Giza Cotton"
                    className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm text-espresso transition-all focus:border-champagne focus:outline-none focus:ring-2 focus:ring-champagne/20"
                    required
                  />
                </div>

                {/* Category & Color */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm text-espresso transition-all focus:border-champagne focus:outline-none focus:ring-2 focus:ring-champagne/20"
                    >
                      {FORM_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                      Color <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="color"
                      value={formData.color}
                      onChange={handleChange}
                      placeholder="e.g. Ivory, Midnight Blue"
                      className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm text-espresso transition-all focus:border-champagne focus:outline-none focus:ring-2 focus:ring-champagne/20"
                      required
                    />
                  </div>
                </div>

                {/* Price & Quantity */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                      Price Per Meter (₹) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="pricePerMeter"
                      min="0"
                      step="0.01"
                      value={formData.pricePerMeter}
                      onChange={handleChange}
                      placeholder="e.g. 24.50"
                      className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm text-espresso transition-all focus:border-champagne focus:outline-none focus:ring-2 focus:ring-champagne/20"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                      Available Stock (meters) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="availableQuantity"
                      min="0"
                      step="0.1"
                      value={formData.availableQuantity}
                      onChange={handleChange}
                      placeholder="e.g. 100"
                      className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm text-espresso transition-all focus:border-champagne focus:outline-none focus:ring-2 focus:ring-champagne/20"
                      required
                    />
                  </div>
                </div>

                {/* Image URL */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Image URL <span className="text-xs font-normal lowercase">(optional)</span>
                  </label>
                  <div className="relative">
                    <ImageIcon
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                      type="url"
                      name="imageUrl"
                      value={formData.imageUrl}
                      onChange={handleChange}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full rounded-xl border border-line bg-white py-2.5 pl-10 pr-4 text-sm text-espresso transition-all focus:border-champagne focus:outline-none focus:ring-2 focus:ring-champagne/20"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Description <span className="text-xs font-normal lowercase">(optional)</span>
                  </label>
                  <textarea
                    name="description"
                    rows="3"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Weave, weight, recommended garments..."
                    className="w-full rounded-xl border border-line bg-white p-3 text-sm text-espresso transition-all focus:border-champagne focus:outline-none focus:ring-2 focus:ring-champagne/20 resize-none"
                  />
                </div>

                {/* Buttons */}
                <div className="flex items-center justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-muted transition-colors hover:bg-ivory hover:text-espresso"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition-all hover:bg-blue-700 disabled:opacity-60"
                  >
                    <Save size={16} />
                    <span>{isSubmitting ? "Saving..." : editingFabric ? "Update Fabric" : "Add Fabric"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ─── DELETE FABRIC CONFIRMATION MODAL ──────────────────────────────── */}
        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <Trash2 size={24} />
              </div>
              <h3 className="mt-4 font-serif text-lg font-bold text-espresso">
                Remove Fabric from Catalog?
              </h3>
              <p className="mt-2 text-xs text-muted leading-relaxed">
                Are you sure you want to remove <strong>{deleteTarget.name}</strong>? This action cannot be undone and will delete the record from MongoDB.
              </p>

              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="flex-1 rounded-xl border border-line py-2.5 text-sm font-semibold text-muted transition-colors hover:bg-ivory"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteFabric}
                  disabled={isDeleting}
                  className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white shadow-md shadow-red-600/25 transition-colors hover:bg-red-700 disabled:opacity-60"
                >
                  {isDeleting ? "Deleting..." : "Yes, Delete"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ─── REMOVE CUSTOMER SELECTION CONFIRMATION MODAL ──────────────────── */}
        {deleteSelectionTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl text-center animate-fade-in">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <Trash2 size={24} />
              </div>
              <h3 className="mt-4 font-serif text-lg font-bold text-espresso">
                Remove Customer Selection?
              </h3>
              <p className="mt-2 text-xs text-muted leading-relaxed">
                Remove <strong>{deleteSelectionTarget.userId?.name || "Customer"}'s</strong> reservation of{" "}
                <strong>{deleteSelectionTarget.fabricId?.name}</strong> ({deleteSelectionTarget.quantity}m)?
              </p>

              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteSelectionTarget(null)}
                  className="flex-1 rounded-xl border border-line py-2.5 text-sm font-semibold text-muted hover:bg-ivory"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteSelection}
                  disabled={isDeletingSelection}
                  className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white shadow-md shadow-red-600/25 hover:bg-red-700 disabled:opacity-60"
                >
                  {isDeletingSelection ? "Deleting..." : "Yes, Remove"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

