import { useLocation } from "react-router-dom";
import { Construction } from "lucide-react";
import { allModules } from "../data/navigation";
import "./ModulePlaceholder.css";

export default function ModulePlaceholder() {
  const { pathname } = useLocation();
  const module = allModules.find((m) => m.path === pathname);
  const Icon = module?.icon || Construction;

  return (
    <div className="placeholder">
      <span className="placeholder-icon">
        <Icon size={30} />
      </span>
      <h1>{module?.label || "Module"}</h1>
      <p>{module?.description}</p>
      <span className="badge badge-purple">UI coming in the next step</span>
    </div>
  );
}