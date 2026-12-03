import { useEffect, useState } from "react";

// Keeps a list of records and gives you create / update / remove / reset.
// getKey: how to find one record (for example r => r.id)
// storageKey: saves the list in the browser so it stays after refresh
export default function useCrud(initialRows, getKey, storageKey) {
  const [rows, setRows] = useState(() => {
    if (!storageKey) return initialRows;
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : initialRows;
    } catch {
      return initialRows;
    }
  });

  useEffect(() => {
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(rows));
    } catch {
      /* storage full or blocked: ignore */
    }
  }, [rows, storageKey]);

  // C: add a new record at the top
  const create = (row) => setRows((prev) => [row, ...prev]);

  // U: change some fields of one record
  const update = (key, changes) =>
    setRows((prev) => prev.map((r) => (getKey(r) === key ? { ...r, ...changes } : r)));

  // D: remove one record
  const remove = (key) => setRows((prev) => prev.filter((r) => getKey(r) !== key));

  // Go back to the original dummy data
  const reset = () => setRows(initialRows);

  return { rows, create, update, remove, reset };
}