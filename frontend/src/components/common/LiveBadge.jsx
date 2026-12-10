import { useEffect, useState } from "react";
import "./LiveBadge.css";

export default function LiveBadge({ label = "Live" }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <span className="live-badge" title="This page updates the moment you make a change">
      <i className="live-dot" />
      {label}
      <time>{now.toLocaleTimeString("en-IN")}</time>
    </span>
  );
}