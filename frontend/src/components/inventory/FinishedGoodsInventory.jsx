import React, { useMemo, useState } from "react";

import {
  Package,
  MapPin,
  Calendar,
  Search,
  Truck,
  CheckCircle,
  Clock,
  Plus,
  X,
  Save,
  Hash,
  AlertTriangle,
} from "lucide-react";

import "./FinishedGoodsInventory.css";

const initialProducts = [
  {
    id: 1,
    name: "Stand-up Pouch with Zipper",
    category: "Food Packaging",
    batch: "FG-2026-081",
    quantity: 50000,
    unit: "Pieces",
    location: "FG Warehouse A",
    date: "06 Aug 2026",
    status: "Ready Dispatch",
  },
  {
    id: 2,
    name: "Printed Laminated Roll",
    category: "Flexible Film",
    batch: "FG-2026-090",
    quantity: 12,
    unit: "Tons",
    location: "FG Warehouse B",
    date: "05 Aug 2026",
    status: "Quality Check",
  },
  {
    id: 3,
    name: "Retort Pouch (Curry Pack)",
    category: "Premium Packaging",
    batch: "FG-2026-102",
    quantity: 25000,
    unit: "Pieces",
    location: "FG Warehouse C",
    date: "04 Aug 2026",
    status: "Ready Dispatch",
  },
  {
    id: 4,
    name: "Agriculture Mulch Film Roll",
    category: "Agriculture Packaging",
    batch: "FG-2026-120",
    quantity: 8,
    unit: "Tons",
    location: "FG Warehouse B",
    date: "03 Aug 2026",
    status: "Production Complete",
  },
  {
    id: 5,
    name: "Spout Pouch (250ml)",
    category: "Liquid Packaging",
    batch: "FG-2026-134",
    quantity: 18000,
    unit: "Pieces",
    location: "FG Warehouse A",
    date: "02 Aug 2026",
    status: "Quality Check",
  },
  {
    id: 6,
    name: "Shrink Sleeve Label",
    category: "Label",
    batch: "FG-2026-141",
    quantity: 60000,
    unit: "Pieces",
    location: "FG Warehouse C",
    date: "01 Aug 2026",
    status: "Ready Dispatch",
  },
];

const emptyForm = {
  name: "",
  category: "Food Packaging",
  batch: "",
  quantity: "",
  unit: "Pieces",
  location: "FG Warehouse A",
  date: "2026-08-14",
  status: "Production Complete",
};

function FinishedGoodsInventory() {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");

  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const categories = [
    "All",
    "Food Packaging",
    "Flexible Film",
    "Premium Packaging",
    "Agriculture Packaging",
    "Liquid Packaging",
    "Label",
  ];

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      return (
        item.name.toLowerCase().includes(search.toLowerCase()) &&
        (category === "All" || item.category === category) &&
        (status === "All" || item.status === status)
      );
    });
  }, [products, search, category, status]);

  const readyCount = products.filter(
    (item) => item.status === "Ready Dispatch",
  ).length;

  const totalUnits = products.reduce((sum, item) => {
    return item.unit === "Pieces" ? sum + item.quantity : sum;
  }, 0);

  const openAddModal = () => {
    setForm(emptyForm);
    setErrors({});
    setShowAddModal(true);
  };

  const closeAddModal = () => setShowAddModal(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const formatDate = (isoDate) => {
    if (!isoDate) return "";

    const date = new Date(isoDate);

    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.name.trim()) nextErrors.name = "Product name is required";
    if (!form.batch.trim()) nextErrors.batch = "Batch number is required";
    if (!form.quantity || Number(form.quantity) <= 0)
      nextErrors.quantity = "Enter a valid quantity";

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const submitProduct = () => {
    if (!validate()) return;

    const newProduct = {
      id: Date.now(),
      name: form.name.trim(),
      category: form.category,
      batch: form.batch.trim().toUpperCase(),
      quantity: Number(form.quantity),
      unit: form.unit,
      location: form.location,
      date: formatDate(form.date),
      status: form.status,
    };

    setProducts((prev) => [newProduct, ...prev]);
    closeAddModal();
  };

  return (
    <div className="finished-container">
      {/* Header */}

      <div className="finished-header">
        <div>
          <h2>Finished Goods Inventory</h2>
          <p>Ready products available for customer dispatch</p>
        </div>

        <div className="finished-header-actions">
          <div className="finished-summary">
            <div>
              <strong>{readyCount}</strong>
              <span>Dispatch Ready</span>
            </div>

            <div>
              <strong>{(totalUnits / 1000).toFixed(0)}K</strong>
              <span>Total Units</span>
            </div>
          </div>

          <button className="add-finished-btn" onClick={openAddModal}>
            <Plus size={17} />
            New FG Entry
          </button>
        </div>
      </div>

      {/* Search */}

      <div className="finished-search">
        <Search size={20} />

        <input
          placeholder="Search finished products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Filters */}

      <div className="finished-filters">
        <div className="category-buttons">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? "active" : ""}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="All">All Status</option>
          <option value="Ready Dispatch">Ready Dispatch</option>
          <option value="Quality Check">Quality Check</option>
          <option value="Production Complete">Production Complete</option>
        </select>
      </div>

      {/* Product Cards */}

      <div className="finished-grid">
        {filteredProducts.map((product) => (
          <div className="finished-card" key={product.id}>
            <div className="product-top">
              <div className="product-icon">
                <Package />
              </div>

              <div>
                <h3>{product.name}</h3>
                <span>{product.category}</span>
              </div>
            </div>

            <div className="product-details">
              <p>
                <Package size={15} />
                Batch:
                <b>{product.batch}</b>
              </p>

              <p>
                <Truck size={15} />
                Quantity:
                <b>
                  {product.quantity.toLocaleString("en-IN")} {product.unit}
                </b>
              </p>

              <p>
                <MapPin size={15} />
                {product.location}
              </p>

              <p>
                <Calendar size={15} />
                {product.date}
              </p>
            </div>

            <div
              className={`finished-status ${
                product.status === "Ready Dispatch"
                  ? "ready"
                  : product.status === "Quality Check"
                    ? "check"
                    : "complete"
              }`}
            >
              {product.status === "Ready Dispatch" ? (
                <CheckCircle size={15} />
              ) : (
                <Clock size={15} />
              )}
              {product.status}
            </div>
          </div>
        ))}

        {filteredProducts.length === 0 && (
          <div className="finished-empty">
            <Package size={38} />
            <h3>No finished goods found</h3>
            <p>Try changing your search or filters.</p>
          </div>
        )}
      </div>

      {/* ADD FINISHED GOODS MODAL */}

      {showAddModal && (
        <div className="fg-overlay" onClick={closeAddModal}>
          <div className="fg-modal" onClick={(e) => e.stopPropagation()}>
            <div className="fg-header">
              <div>
                <div className="fg-title-icon">
                  <Package size={21} />
                </div>

                <div>
                  <h2>New Finished Goods Entry</h2>
                  <p>Log a completed production batch into FG stock</p>
                </div>
              </div>

              <button className="fg-close" onClick={closeAddModal}>
                <X size={19} />
              </button>
            </div>

            <div className="fg-body">
              <div className="fg-grid">
                <div className="fg-field full">
                  <label>Product Name *</label>

                  <div className="fg-icon-input">
                    <Package size={16} />

                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="e.g. Three Side Seal Pouch"
                    />
                  </div>

                  {errors.name && <span className="fg-error">{errors.name}</span>}
                </div>

                <div className="fg-field">
                  <label>Category</label>

                  <select name="category" value={form.category} onChange={handleChange}>
                    <option>Food Packaging</option>
                    <option>Flexible Film</option>
                    <option>Premium Packaging</option>
                    <option>Agriculture Packaging</option>
                    <option>Liquid Packaging</option>
                    <option>Label</option>
                  </select>
                </div>

                <div className="fg-field">
                  <label>Batch Number *</label>

                  <div className="fg-icon-input">
                    <Hash size={16} />

                    <input
                      type="text"
                      name="batch"
                      value={form.batch}
                      onChange={handleChange}
                      placeholder="e.g. FG-2026-155"
                    />
                  </div>

                  {errors.batch && <span className="fg-error">{errors.batch}</span>}
                </div>

                <div className="fg-field">
                  <label>Quantity *</label>

                  <div className="fg-input-with-unit">
                    <input
                      type="number"
                      name="quantity"
                      min="0"
                      value={form.quantity}
                      onChange={handleChange}
                      placeholder="0"
                    />

                    <select name="unit" value={form.unit} onChange={handleChange}>
                      <option>Pieces</option>
                      <option>Tons</option>
                      <option>Kg</option>
                      <option>Rolls</option>
                    </select>
                  </div>

                  {errors.quantity && (
                    <span className="fg-error">{errors.quantity}</span>
                  )}
                </div>

                <div className="fg-field">
                  <label>Warehouse Location</label>

                  <select name="location" value={form.location} onChange={handleChange}>
                    <option>FG Warehouse A</option>
                    <option>FG Warehouse B</option>
                    <option>FG Warehouse C</option>
                  </select>
                </div>

                <div className="fg-field">
                  <label>Production Date</label>

                  <div className="fg-icon-input">
                    <Calendar size={16} />

                    <input
                      type="date"
                      name="date"
                      value={form.date}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="fg-field">
                  <label>Status</label>

                  <select name="status" value={form.status} onChange={handleChange}>
                    <option>Production Complete</option>
                    <option>Quality Check</option>
                    <option>Ready Dispatch</option>
                  </select>
                </div>
              </div>

              <div className="fg-note">
                <AlertTriangle size={14} />
                <span>
                  New entries appear at the top of the finished goods list
                  immediately after saving.
                </span>
              </div>
            </div>

            <div className="fg-footer">
              <button className="fg-cancel-btn" onClick={closeAddModal}>
                Cancel
              </button>

              <button className="fg-submit-btn" onClick={submitProduct}>
                <Save size={16} />
                Save Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default FinishedGoodsInventory;