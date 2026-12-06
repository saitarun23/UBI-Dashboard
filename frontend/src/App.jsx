import { Routes, Route } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard/Dashboard";
import Sales from "./pages/Sales/Sales";
import Estimation from "./pages/Estimation/Estimation";
import Products from "./pages/Products/Products";
import Planning from "./pages/Planning/Planning";
import ShopFloor from "./pages/ShopFloor/ShopFloor";
import Tooling from "./pages/Tooling/Tooling";
import Inventory from "./pages/Inventory/Inventory";
import Purchase from "./pages/Purchase/Purchase";
import Quality from "./pages/Quality/Quality";
import Maintenance from "./pages/Maintenance/Maintenance";
import Waste from "./pages/Waste/Waste";
import Safety from "./pages/Safety/Safety";
import Dispatch from "./pages/Dispatch/Dispatch";
import Hr from "./pages/Hr/Hr";
import Finance from "./pages/Finance/Finance";
import Expenses from "./pages/Expenses/Expenses";
import Loans from "./pages/Loans/Loans";
import ModulePlaceholder from "./pages/ModulePlaceholder";
import { allModules } from "./data/navigation";

// Add each new module page here as we build it
const pages = {
  "/sales": <Sales />,
  "/estimation": <Estimation />,
  "/products": <Products />,
  "/planning": <Planning />,
  "/manufacturing": <ShopFloor />,
  "/tooling": <Tooling />,
  "/inventory": <Inventory />,
  "/purchase": <Purchase />,
  "/quality": <Quality />,
  "/maintenance": <Maintenance />,
  "/waste": <Waste />,
  "/safety": <Safety />,
  "/dispatch": <Dispatch />,
  "/hr": <Hr />,
  "/finance": <Finance />,
  "/expenses": <Expenses />,
  "/loans": <Loans />,
};

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        {allModules
          .filter((m) => m.path !== "/")
          .map((m) => (
            <Route key={m.path} path={m.path} element={pages[m.path] || <ModulePlaceholder />} />
          ))}
      </Route>
    </Routes>
  );
}