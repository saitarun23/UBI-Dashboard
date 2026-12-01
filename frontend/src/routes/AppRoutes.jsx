import React from "react";

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";

// Scroll
import ScrollToTop from "../components/ScrollToTop";

// Dashboard
import Dashboard from "../pages/Dashboard/Dashboard";

// Customers & Suppliers
import Customers from "../pages/Customers/Customers";
import Suppliers from "../pages/Suppliers/Suppliers";
import Products from "../pages/Products/Products";
import Machines from "../pages/Machines/Machines";

// Sales
import SalesDashboard from "../pages/Sales/SalesDashboard";
import SalesOrders from "../pages/Sales/SalesOrders";
import Enquiry from "../pages/Sales/Enquiry";
import Quotation from "../pages/Sales/Quotation";

// Purchase
import PurchaseRequest from "../pages/Purchase/PurchaseRequest";
import PurchaseOrders from "../pages/Purchase/PurchaseOrders";

// Inventory
import Inventory from "../pages/Inventory/Inventory";

// Production
import Production from "../pages/Production/Production";
import JobCards from "../pages/Production/JobCards";
import Printing from "../pages/Production/Printing";
import Lamination from "../pages/Production/Lamination";
import Slitting from "../pages/Production/Slitting";
import PouchMaking from "../pages/Production/PouchMaking";
import ProductionReports from "../pages/Production/ProductionReports";

// Dispatch
import Dispatch from "../pages/Dispatch/Dispatch";

// Quality Control
import QualityControl from "../pages/QualityControl/QualityControl";


// Maintenance
import Maintenance from "../pages/Maintenance/Maintenance";

// Reports
import Reports from "../pages/Reports/Reports";

// Settings
import Settings from "../pages/Settings/Settings";

function AppRoutes() {
  return (
    <BrowserRouter>
      <ScrollToTop />

      <Routes>
        <Route element={<MainLayout />}>
          {/* Default */}

          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Dashboard */}

          <Route path="/dashboard" element={<Dashboard />} />

          {/* Masters */}

          <Route path="/customers" element={<Customers />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/products" element={<Products />} />
          <Route path="/machines" element={<Machines />} />

          {/* Sales */}
          <Route path="/sales" element={<SalesDashboard />} />
          <Route path="/sales-orders" element={<SalesOrders />} />
          <Route path="/enquiry" element={<Enquiry />} />
          <Route path="/quotation" element={<Quotation />} />

          {/* Purchase */}

          <Route path="/purchase-request" element={<PurchaseRequest />} />
          <Route path="/purchase-orders" element={<PurchaseOrders />} />

          {/* Inventory */}

          <Route path="/inventory" element={<Inventory />} />
      
          {/* Production */}

          <Route path="/production" element={<Production />} />

          <Route path="/job-cards" element={<JobCards />} />

          <Route path="/printing" element={<Printing />} />

          <Route path="/lamination" element={<Lamination />} />

          <Route path="/slitting" element={<Slitting />} />

          <Route path="/pouch-making" element={<PouchMaking />} />

          <Route path="/production-reports" element={<ProductionReports />} />

          {/* Dispatch */}

          <Route path="/dispatch" element={<Dispatch />} />

          {/*Quality Control */}
          <Route path="/quality" element={<QualityControl />} />
          
          {/* Maintenance */}
          <Route path="/maintenance" element={<Maintenance />} />

          {/* Reports */}
          <Route path="/reports" element={<Reports />} />

          {/* Settings */}
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
