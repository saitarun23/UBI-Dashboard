import React, { useMemo, useState } from "react";

import {
  Package,
  MapPin,
  Calendar,
  Layers,
  Search,
  Plus,
  Droplet,
  Film,
} from "lucide-react";

import AddMaterialForm from "./AddMaterialForm";

import "./MaterialInventory.css";

const initialMaterials = [
  {
    id: 1,
    name: "BOPP Film 20 Micron",
    category: "Film",
    supplier: "Cosmo Films",
    batch: "BF-2026-081",
    quantity: 25,
    unit: "Tons",
    location: "Warehouse A-01",
    date: "06 Aug 2026",
    minimum: 10,
    status: "Available",
  },
  {
    id: 2,
    name: "PET Film 12 Micron",
    category: "Film",
    supplier: "Sri Lakshmi Polymers",
    batch: "PF-2026-045",
    quantity: 8,
    unit: "Tons",
    location: "Warehouse A-02",
    date: "05 Aug 2026",
    minimum: 10,
    status: "Low Stock",
  },
  {
    id: 3,
    name: "Aluminium Foil 9 Micron",
    category: "Foil",
    supplier: "Bharat Aluminium Foils",
    batch: "AF-2026-019",
    quantity: 6,
    unit: "Tons",
    location: "Warehouse B-03",
    date: "05 Aug 2026",
    minimum: 8,
    status: "Low Stock",
  },
  {
    id: 4,
    name: "Rotogravure Ink — Cyan",
    category: "Ink",
    supplier: "ColorPrint Chemicals",
    batch: "INK-2026-022",
    quantity: 95,
    unit: "Kg",
    location: "Chemical Store",
    date: "04 Aug 2026",
    minimum: 300,
    status: "Critical",
  },
  {
    id: 5,
    name: "Solventless Adhesive",
    category: "Adhesive",
    supplier: "Global Adhesives Pvt Ltd",
    batch: "AD-2026-019",
    quantity: 800,
    unit: "Kg",
    location: "Chemical Store",
    date: "03 Aug 2026",
    minimum: 400,
    status: "Available",
  },
  {
    id: 6,
    name: "Zipper Tape (Resealable)",
    category: "Consumable",
    supplier: "PackTech Components",
    batch: "ZT-2026-011",
    quantity: 3000,
    unit: "Mtr",
    location: "Warehouse C-01",
    date: "02 Aug 2026",
    minimum: 5000,
    status: "Critical",
  },
  {
    id: 7,
    name: "Kraft Paper 80 GSM",
    category: "Substrate",
    supplier: "Andhra Paper Mills",
    batch: "KP-2026-007",
    quantity: 12,
    unit: "Tons",
    location: "Warehouse A-04",
    date: "01 Aug 2026",
    minimum: 6,
    status: "Available",
  },
  {
    id: 8,
    name: "Machine Cleaning Solvent",
    category: "Consumable",
    supplier: "Industrial Solvents India",
    batch: "SOL-2026-004",
    quantity: 85,
    unit: "Ltr",
    location: "Chemical Store",
    date: "30 Jul 2026",
    minimum: 100,
    status: "Low Stock",
  },
];

const categoryIcon = (category) => {
  if (category === "Ink") return <Droplet size={20} />;
  if (category === "Film") return <Film size={20} />;
  return <Package size={20} />;
};

function MaterialInventory() {
  const [materials, setMaterials] = useState(initialMaterials);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");

  const categories = [
    "All",
    "Film",
    "Ink",
    "Adhesive",
    "Foil",
    "Substrate",
    "Consumable",
  ];

  const filteredMaterials = useMemo(() => {
    return materials.filter((item) => {
      const matchesSearch = item.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory = category === "All" || item.category === category;
      const matchesStatus = status === "All" || item.status === status;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [materials, search, category, status]);

  const addMaterial = (newItem) => {
    setMaterials((prev) => [{ id: Date.now(), ...newItem }, ...prev]);
  };

  return (
    <div className="material-inventory">
      <div className="material-header">
        <div>
          <h2>Raw Material Inventory</h2>
          <p>Batch-wise tracking of films, inks, adhesives &amp; substrates</p>
        </div>

        <button className="add-material-btn" onClick={() => setOpen(true)}>
          <Plus size={17} />
          Add Material
        </button>
      </div>

      <div className="inventory-tools">
        <div className="search-box">
          <Search size={18} />

          <input
            placeholder="Search material..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="All">All Status</option>
          <option value="Available">Available</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Critical">Critical</option>
        </select>
      </div>

      <div className="category-tabs">
        {categories.map((item) => (
          <button
            className={category === item ? "active" : ""}
            onClick={() => setCategory(item)}
            key={item}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="material-grid">
        {filteredMaterials.map((item) => (
          <div className="material-card" key={item.id}>
            <div className="material-title">
              <div className={`material-icon cat-${item.category.toLowerCase()}`}>
                {categoryIcon(item.category)}
              </div>

              <div>
                <h3>{item.name}</h3>
                <span>
                  {item.category} · {item.supplier}
                </span>
              </div>
            </div>

            <div className="material-details">
              <p>
                <Layers size={14} />
                Batch: <b>{item.batch}</b>
              </p>

              <p>
                <Package size={14} />
                <b>
                  {item.quantity.toLocaleString("en-IN")} {item.unit}
                </b>
              </p>

              <p>
                <MapPin size={14} />
                {item.location}
              </p>

              <p>
                <Calendar size={14} />
                {item.date}
              </p>
            </div>

            <div className={`stock-status ${item.status.replaceAll(" ", "-")}`}>
              {item.status}
            </div>
          </div>
        ))}

        {filteredMaterials.length === 0 && (
          <div className="material-empty">
            <Package size={38} />
            <h3>No materials found</h3>
            <p>Try changing your search or filters.</p>
          </div>
        )}
      </div>

      <AddMaterialForm open={open} setOpen={setOpen} onAdd={addMaterial} />
    </div>
  );
}

export default MaterialInventory;