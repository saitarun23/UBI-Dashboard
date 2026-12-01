import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Package,
  Plus,
  Search,
  Filter,
  Eye,
  Pencil,
  MoreVertical,
  CheckCircle,
  AlertTriangle,
  XCircle,
  X,
  Trash2,
} from "lucide-react";

import "./Products.css";

const initialProducts = [
  {
    id: 1,
    code: "UB-FP-001",
    name: "Coffee Stand-Up Pouch",
    category: "Food Packaging",
    type: "Stand-Up Pouch",
    structure: "PET / METPET / PE",
    size: "250g",
    uom: "PCS",
    stock: 42500,
    minStock: 10000,
    price: 4.85,
    status: "Active",
  },
  {
    id: 2,
    code: "UB-FP-002",
    name: "Rice Packaging Pouch",
    category: "Food Packaging",
    type: "3-Side Seal",
    structure: "PET / PE",
    size: "1 KG",
    uom: "PCS",
    stock: 28200,
    minStock: 8000,
    price: 5.4,
    status: "Active",
  },
  {
    id: 3,
    code: "UB-FP-003",
    name: "Spice Packaging Pouch",
    category: "Food Packaging",
    type: "Center Seal",
    structure: "PET / PE",
    size: "500g",
    uom: "PCS",
    stock: 7600,
    minStock: 10000,
    price: 3.75,
    status: "Low Stock",
  },
  {
    id: 4,
    code: "UB-AG-001",
    name: "Agriculture Fertilizer Bag",
    category: "Agriculture Packaging",
    type: "Woven Bag",
    structure: "PP / PE",
    size: "25 KG",
    uom: "PCS",
    stock: 15400,
    minStock: 5000,
    price: 12.5,
    status: "Active",
  },
  {
    id: 5,
    code: "UB-IN-001",
    name: "Industrial Laminated Roll",
    category: "Industrial Packaging",
    type: "Laminated Roll",
    structure: "PET / PE",
    size: "500mm",
    uom: "ROLL",
    stock: 1280,
    minStock: 300,
    price: 1850,
    status: "Active",
  },
  {
    id: 6,
    code: "UB-BV-001",
    name: "Liquid Packaging Film",
    category: "Liquid Packaging",
    type: "Laminated Film",
    structure: "PET / PE",
    size: "1 Meter",
    uom: "KG",
    stock: 420,
    minStock: 500,
    price: 245,
    status: "Low Stock",
  },
  {
    id: 7,
    code: "UB-FP-004",
    name: "Frozen Food Pouch",
    category: "Food Packaging",
    type: "Stand-Up Pouch",
    structure: "PET / PE",
    size: "500g",
    uom: "PCS",
    stock: 18600,
    minStock: 6000,
    price: 6.2,
    status: "Active",
  },
  {
    id: 8,
    code: "UB-HC-001",
    name: "Healthcare Packaging Pouch",
    category: "Healthcare Packaging",
    type: "3-Side Seal",
    structure: "PET / PE",
    size: "200g",
    uom: "PCS",
    stock: 0,
    minStock: 3000,
    price: 7.8,
    status: "Inactive",
  },
];

const CATEGORIES = [
  "Food Packaging",
  "Agriculture Packaging",
  "Industrial Packaging",
  "Liquid Packaging",
  "Healthcare Packaging",
];

const STATUSES = ["Active", "Low Stock", "Inactive"];
const UOM_OPTIONS = ["PCS", "ROLL", "KG"];

const emptyForm = {
  name: "",
  code: "",
  category: "Food Packaging",
  type: "",
  structure: "",
  size: "",
  uom: "PCS",
  stock: "",
  minStock: "",
  price: "",
  status: "Active",
};

function Products() {
  const [productList, setProductList] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Form & Modal States
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [viewItem, setViewItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [menuOpenId, setMenuOpenId] = useState(null);

  const categories = [
    "All",
    ...new Set(productList.map((product) => product.category)),
  ];

  const filteredProducts = useMemo(() => {
    return productList.filter((product) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        product.code.toLowerCase().includes(searchValue) ||
        product.name.toLowerCase().includes(searchValue) ||
        product.category.toLowerCase().includes(searchValue) ||
        product.type.toLowerCase().includes(searchValue);

      const matchesCategory =
        categoryFilter === "All" || product.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" || product.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [productList, search, categoryFilter, statusFilter]);

  const activeProducts = productList.filter(
    (product) => product.status === "Active",
  ).length;

  const lowStockProducts = productList.filter(
    (product) => product.status === "Low Stock",
  ).length;

  const inactiveProducts = productList.filter(
    (product) => product.status === "Inactive",
  ).length;

  const totalStock = productList.reduce(
    (total, product) => total + Number(product.stock || 0),
    0,
  );

  const getStatusIcon = (productStatus) => {
    if (productStatus === "Active") return <CheckCircle size={15} />;
    if (productStatus === "Low Stock") return <AlertTriangle size={15} />;
    return <XCircle size={15} />;
  };

  // Form Handlers
  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = "Enter product name";
    if (!formData.code.trim()) errors.code = "Enter product code";
    if (!formData.type.trim()) errors.type = "Enter product type";
    if (!formData.price || Number(formData.price) <= 0)
      errors.price = "Enter valid price";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const openCreateForm = () => {
    setEditId(null);
    setFormData(emptyForm);
    setFormErrors({});
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setMenuOpenId(null);
    setEditId(product.id);
    setFormData({
      name: product.name,
      code: product.code,
      category: product.category,
      type: product.type,
      structure: product.structure,
      size: product.size,
      uom: product.uom,
      stock: product.stock,
      minStock: product.minStock,
      price: product.price,
      status: product.status,
    });
    setFormErrors({});
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditId(null);
    setFormData(emptyForm);
    setFormErrors({});
  };

  const submitForm = (event) => {
    event.preventDefault();
    if (!validate()) return;

    // Auto-calculate low stock status based on inventory
    let calculatedStatus = formData.status;
    if (
      formData.status === "Active" &&
      Number(formData.stock) < Number(formData.minStock)
    ) {
      calculatedStatus = "Low Stock";
    }

    if (editId) {
      setProductList((prev) =>
        prev.map((p) =>
          p.id === editId
            ? {
                ...p,
                ...formData,
                stock: Number(formData.stock || 0),
                minStock: Number(formData.minStock || 0),
                price: Number(formData.price || 0),
                status: calculatedStatus,
              }
            : p,
        ),
      );
    } else {
      const newProduct = {
        id: Date.now(),
        ...formData,
        stock: Number(formData.stock || 0),
        minStock: Number(formData.minStock || 0),
        price: Number(formData.price || 0),
        status: calculatedStatus,
      };
      setProductList((prev) => [newProduct, ...prev]);
    }

    closeForm();
  };

  const itemToDelete = productList.find((p) => p.id === deleteId);

  const confirmDelete = () => {
    setProductList((prev) => prev.filter((p) => p.id !== deleteId));
    setDeleteId(null);
  };

  const toggleStatus = (id, currentStatus) => {
    const newStatus = currentStatus === "Inactive" ? "Active" : "Inactive";
    setProductList((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: newStatus } : p)),
    );
    setMenuOpenId(null);
  };

  return (
    <div className="products-page">
      {/* Header */}
      <div className="products-header">
        <div className="products-title">
          <div className="products-title-icon">
            <Package size={26} />
          </div>

          <div>
            <h1>Product Master</h1>
            <p>
              Manage finished products, packaging specifications and product
              information
            </p>
          </div>
        </div>

        <button className="add-product-btn" onClick={openCreateForm}>
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {/* Statistics */}
      <div className="product-stats">
        <div className="product-stat-card blue">
          <div className="stat-icon">
            <Package size={21} />
          </div>
          <div>
            <span>Total Products</span>
            <strong>{productList.length}</strong>
            <small>Product master records</small>
          </div>
        </div>

        <div className="product-stat-card green">
          <div className="stat-icon">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Active Products</span>
            <strong>{activeProducts}</strong>
            <small>Currently available</small>
          </div>
        </div>

        <div className="product-stat-card orange">
          <div className="stat-icon">
            <AlertTriangle size={21} />
          </div>
          <div>
            <span>Low Stock</span>
            <strong>{lowStockProducts}</strong>
            <small>Need replenishment</small>
          </div>
        </div>

        <div className="product-stat-card red">
          <div className="stat-icon">
            <XCircle size={21} />
          </div>
          <div>
            <span>Inactive</span>
            <strong>{inactiveProducts}</strong>
            <small>Not currently produced</small>
          </div>
        </div>
      </div>

      {/* Inventory Overview */}
      <div className="product-overview">
        <div>
          <span>Total Stock Units</span>
          <strong>{totalStock.toLocaleString()}</strong>
        </div>

        <div>
          <span>Product Categories</span>
          <strong>{categories.length - 1}</strong>
        </div>

        <div>
          <span>Last Updated</span>
          <strong>Today, 10:30 AM</strong>
        </div>
      </div>

      {/* Product Table */}
      <div className="products-table-card">
        <div className="products-toolbar">
          <div>
            <h2>Products</h2>
            <p>{filteredProducts.length} products displayed</p>
          </div>

          <div className="products-actions">
            <div className="product-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search product..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="product-filter">
              <Filter size={17} />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <select
              className="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="products-table-wrapper">
          <table className="products-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Type</th>
                <th>Structure</th>
                <th>Size</th>
                <th>Stock</th>
                <th>Price</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => {
                const stockPercentage = Math.min(
                  (product.stock / (product.minStock || 1)) * 100,
                  100,
                );

                return (
                  <tr key={product.id}>
                    <td>
                      <div className="product-name-cell">
                        <div className="product-mini-icon">
                          <Package size={18} />
                        </div>

                        <div>
                          <strong>{product.name}</strong>
                          <span>{product.code}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="category-text">{product.category}</span>
                    </td>

                    <td>
                      <span className="type-badge">{product.type}</span>
                    </td>

                    <td>
                      <span className="structure-text">
                        {product.structure}
                      </span>
                    </td>

                    <td>
                      <strong className="size-text">{product.size}</strong>
                      <span className="uom">{product.uom}</span>
                    </td>

                    <td>
                      <div className="stock-cell">
                        <div className="stock-numbers">
                          <strong>{product.stock.toLocaleString()}</strong>
                          <span>
                            Min {product.minStock.toLocaleString()}
                          </span>
                        </div>

                        <div className="stock-progress">
                          <div
                            className={`stock-progress-bar ${
                              product.stock < product.minStock ? "low" : ""
                            }`}
                            style={{
                              width: `${stockPercentage}%`,
                            }}
                          />
                        </div>
                      </div>
                    </td>

                    <td>
                      <strong className="price">
                        ₹
                        {Number(product.price).toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                        })}
                      </strong>
                    </td>

                    <td>
                      <span
                        className={`product-status ${product.status
                          .toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {getStatusIcon(product.status)}
                        {product.status}
                      </span>
                    </td>

                    <td>
                      <div className="product-row-actions">
                        <button
                          title="View Product"
                          className="row-action view"
                          onClick={() => setViewItem(product)}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          title="Edit Product"
                          className="row-action edit"
                          onClick={() => openEditForm(product)}
                        >
                          <Pencil size={17} />
                        </button>

                        <div className="product-more-wrap">
                          <button
                            title="More"
                            className="row-action more"
                            onClick={() =>
                              setMenuOpenId(
                                menuOpenId === product.id ? null : product.id,
                              )
                            }
                          >
                            <MoreVertical size={17} />
                          </button>

                          {menuOpenId === product.id && (
                            <>
                              <div
                                className="product-menu-backdrop"
                                onClick={() => setMenuOpenId(null)}
                              />
                              <div className="product-menu">
                                <button
                                  onClick={() =>
                                    toggleStatus(product.id, product.status)
                                  }
                                >
                                  {product.status === "Inactive" ? (
                                    <CheckCircle size={13} />
                                  ) : (
                                    <XCircle size={13} />
                                  )}
                                  Mark as{" "}
                                  {product.status === "Inactive"
                                    ? "Active"
                                    : "Inactive"}
                                </button>
                                <button
                                  className="danger"
                                  onClick={() => {
                                    setDeleteId(product.id);
                                    setMenuOpenId(null);
                                  }}
                                >
                                  <Trash2 size={13} />
                                  Delete Product
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredProducts.length === 0 && (
            <div className="products-empty">
              <Package size={42} />
              <h3>No products found</h3>
              <p>Try changing your search or filters.</p>
            </div>
          )}
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {showForm &&
        createPortal(
          <div className="product-modal-overlay" onClick={closeForm}>
            <div className="product-modal" onClick={(e) => e.stopPropagation()}>
              <div className="product-modal-header">
                <div>
                  <h2>{editId ? "Edit Product" : "Add New Product"}</h2>
                  <p>Register finished products and specifications.</p>
                </div>
                <button className="product-modal-close" onClick={closeForm}>
                  <X size={19} />
                </button>
              </div>

              <form onSubmit={submitForm} noValidate>
                <div className="product-form-section">
                  <h3>Basic Details</h3>
                  <div className="product-form-grid">
                    <div className="product-form-group">
                      <label>
                        Product Name <span>*</span>
                      </label>
                      <input
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="e.g. Coffee Stand-Up Pouch"
                        className={formErrors.name ? "field-error" : ""}
                      />
                      {formErrors.name && (
                        <small className="error-text">{formErrors.name}</small>
                      )}
                    </div>

                    <div className="product-form-group">
                      <label>
                        Product Code <span>*</span>
                      </label>
                      <input
                        name="code"
                        value={formData.code}
                        onChange={handleChange}
                        placeholder="e.g. UB-FP-005"
                        className={formErrors.code ? "field-error" : ""}
                      />
                      {formErrors.code && (
                        <small className="error-text">{formErrors.code}</small>
                      )}
                    </div>

                    <div className="product-form-group">
                      <label>Category</label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div className="product-form-group">
                      <label>
                        Type <span>*</span>
                      </label>
                      <input
                        name="type"
                        value={formData.type}
                        onChange={handleChange}
                        placeholder="e.g. Stand-Up Pouch"
                        className={formErrors.type ? "field-error" : ""}
                      />
                      {formErrors.type && (
                        <small className="error-text">{formErrors.type}</small>
                      )}
                    </div>

                    <div className="product-form-group">
                      <label>Structure / Material</label>
                      <input
                        name="structure"
                        value={formData.structure}
                        onChange={handleChange}
                        placeholder="e.g. PET / PE"
                      />
                    </div>

                    <div className="product-form-group">
                      <label>Size / Dimensions</label>
                      <input
                        name="size"
                        value={formData.size}
                        onChange={handleChange}
                        placeholder="e.g. 500g or 20x30 cm"
                      />
                    </div>
                  </div>
                </div>

                <div className="product-form-section">
                  <h3>Inventory & Pricing</h3>
                  <div className="product-form-grid">
                    <div className="product-form-group">
                      <label>Unit of Measure (UOM)</label>
                      <select
                        name="uom"
                        value={formData.uom}
                        onChange={handleChange}
                      >
                        {UOM_OPTIONS.map((u) => (
                          <option key={u}>{u}</option>
                        ))}
                      </select>
                    </div>

                    <div className="product-form-group">
                      <label>
                        Price (₹) <span>*</span>
                      </label>
                      <input
                        type="number"
                        name="price"
                        min="0"
                        step="0.01"
                        value={formData.price}
                        onChange={handleChange}
                        placeholder="0.00"
                        className={formErrors.price ? "field-error" : ""}
                      />
                      {formErrors.price && (
                        <small className="error-text">{formErrors.price}</small>
                      )}
                    </div>

                    <div className="product-form-group">
                      <label>Current Stock</label>
                      <input
                        type="number"
                        name="stock"
                        min="0"
                        value={formData.stock}
                        onChange={handleChange}
                        placeholder="0"
                      />
                    </div>

                    <div className="product-form-group">
                      <label>Minimum Stock Alert</label>
                      <input
                        type="number"
                        name="minStock"
                        min="0"
                        value={formData.minStock}
                        onChange={handleChange}
                        placeholder="0"
                      />
                    </div>

                    <div className="product-form-group">
                      <label>Status</label>
                      <select
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                      >
                        {STATUSES.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="product-modal-footer">
                  <button
                    type="button"
                    className="product-cancel"
                    onClick={closeForm}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="product-save">
                    <Package size={16} />
                    {editId ? "Save Changes" : "Add Product"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {/* VIEW MODAL */}
      {viewItem &&
        createPortal(
          <div
            className="product-modal-overlay"
            onClick={() => setViewItem(null)}
          >
            <div
              className="product-modal product-view-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="product-modal-header">
                <div>
                  <h2>{viewItem.name}</h2>
                  <p>{viewItem.code}</p>
                </div>
                <button
                  className="product-modal-close"
                  onClick={() => setViewItem(null)}
                >
                  <X size={19} />
                </button>
              </div>

              <div className="product-view-grid">
                <div className="product-view-row">
                  <span>Category</span>
                  <strong>{viewItem.category}</strong>
                </div>
                <div className="product-view-row">
                  <span>Type</span>
                  <strong>{viewItem.type}</strong>
                </div>
                <div className="product-view-row">
                  <span>Structure</span>
                  <strong>{viewItem.structure || "-"}</strong>
                </div>
                <div className="product-view-row">
                  <span>Size & UOM</span>
                  <strong>
                    {viewItem.size} {viewItem.uom}
                  </strong>
                </div>
                <div className="product-view-row">
                  <span>Price</span>
                  <strong>
                    ₹
                    {Number(viewItem.price).toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                    })}
                  </strong>
                </div>
                <div className="product-view-row">
                  <span>Stock Status</span>
                  <strong>
                    {viewItem.stock.toLocaleString()} (Min:{" "}
                    {viewItem.minStock.toLocaleString()})
                  </strong>
                </div>
                <div className="product-view-row">
                  <span>System Status</span>
                  <span
                    className={`product-status ${viewItem.status
                      .toLowerCase()
                      .replace(" ", "-")}`}
                  >
                    {getStatusIcon(viewItem.status)}
                    {viewItem.status}
                  </span>
                </div>
              </div>

              <div className="product-modal-footer">
                <button
                  className="product-cancel"
                  onClick={() => setViewItem(null)}
                >
                  Close
                </button>
                <button
                  className="product-save"
                  onClick={() => {
                    openEditForm(viewItem);
                    setViewItem(null);
                  }}
                >
                  <Pencil size={16} />
                  Edit Product
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* DELETE CONFIRM MODAL */}
      {deleteId &&
        createPortal(
          <div
            className="product-modal-overlay"
            onClick={() => setDeleteId(null)}
          >
            <div
              className="product-modal product-confirm-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="product-confirm-icon">
                <AlertTriangle size={22} />
              </div>
              <h3>Delete this product?</h3>
              <p>
                {itemToDelete?.code} — {itemToDelete?.name} will be permanently
                removed. This can&rsquo;t be undone.
              </p>
              <div className="product-modal-footer center">
                <button
                  className="product-cancel"
                  onClick={() => setDeleteId(null)}
                >
                  Cancel
                </button>
                <button className="product-danger" onClick={confirmDelete}>
                  <Trash2 size={16} />
                  Delete Product
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

export default Products;