import { Routes, Route } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard/Dashboard";
import ModulePlaceholder from "./pages/ModulePlaceholder";
import { allModules } from "./data/navigation";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        {allModules
          .filter((m) => m.path !== "/")
          .map((m) => (
            <Route key={m.path} path={m.path} element={<ModulePlaceholder />} />
          ))}
      </Route>
    </Routes>
  );
}