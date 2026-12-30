import { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { mongoEntities } from '@/lib/mongoEntities';

const InventoryContext = createContext(null);

// Module-level cache so preview re-mounts (HMR / iframe refresh) restore the
// last snapshot instantly instead of re-fetching and flashing a loading state
// that disrupts data entry.
let _cache = null;

// Always show the newest movements first, whatever order/type the database
// returned the dates in (string vs Date, missing created_date on old records).
const ts = (r) => new Date(r?.created_date || r?.date || 0).getTime() || 0;
const newestFirst = (arr) => (arr || []).slice().sort((a, b) => ts(b) - ts(a));

export function InventoryProvider({ children }) {
  const [items, setItems] = useState(() => _cache?.items || []);
  const [issues, setIssues] = useState(() => _cache?.issues || []);
  const [receipts, setReceipts] = useState(() => _cache?.receipts || []);
  const [transfers, setTransfers] = useState(() => _cache?.transfers || []);
  const [balanceMap, setBalanceMap] = useState(() => _cache?.balances || {});
  const [reservations, setReservations] = useState(() => _cache?.reservations || []);
  const [itemsLoading, setItemsLoading] = useState(!_cache);
  const [movementsLoading, setMovementsLoading] = useState(!_cache);
  const [loadError, setLoadError] = useState(false);

  // Load the inventory snapshot (items + precomputed balances + recent movements)
  // via a single backend function so the client doesn't issue many entity reads.
  // When cached data already exists, the refetch runs silently in the background
  // (no loading flicker) so it never disrupts in-progress data entry.
  const reload = useCallback(async () => {
    if (!_cache) { setItemsLoading(true); setMovementsLoading(true); }
    try {
      const res = await base44.functions.invoke('getInventorySnapshot');
      const data = res.data || res;
      try {
        const rvs = await mongoEntities.Reservation.list();
        data.reservations = Array.isArray(rvs) ? rvs : (rvs?.data || []);
      } catch { /* offline — keep cached reservations */ }
      data.issues = newestFirst(data.issues);
      data.receipts = newestFirst(data.receipts);
      data.transfers = newestFirst(data.transfers);
      _cache = data;
      setItems(data.items || []);
      setIssues(data.issues);
      setReceipts(data.receipts);
      setTransfers(data.transfers);
      setBalanceMap(data.balances || {});
      if (data.reservations) setReservations(data.reservations);
      setLoadError(false);
    } catch (e) {
      // Request failed — keep the current data on screen, but surface the real reason.
      setLoadError(String(e?.message || e || 'error'));
    } finally {
      setItemsLoading(false);
      setMovementsLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const loading = itemsLoading || movementsLoading;

  // --- Optimistic local mutations (avoid full reloads after each CRUD op) ---
  const upsertItem = useCallback((item) => setItems((prev) => {
    const idx = prev.findIndex((i) => i.id === item.id);
    if (idx >= 0) { const copy = [...prev]; copy[idx] = { ...copy[idx], ...item }; return copy; }
    return [item, ...prev];
  }), []);
  const removeItem = useCallback((id) => setItems((prev) => prev.filter((i) => i.id !== id)), []);

  const adjustBalance = useCallback((itemId, delta) => {
    if (!itemId) return;
    setBalanceMap((prev) => ({ ...prev, [itemId]: (prev[itemId] ?? 0) + delta }));
  }, []);

  const addIssue = useCallback((rec) => {
    setIssues((prev) => [rec, ...prev]);
    if (!rec.cancelled) adjustBalance(rec.item_id, -(Number(rec.quantity) || 0));
  }, [adjustBalance]);
  const patchIssue = useCallback((id, patch) => setIssues((prev) => prev.map((i) => i.id === id ? { ...i, ...patch } : i)), []);

  const addReceipt = useCallback((rec) => {
    setReceipts((prev) => [rec, ...prev]);
    if (!rec.cancelled) adjustBalance(rec.item_id, Number(rec.quantity) || 0);
  }, [adjustBalance]);
  const patchReceipt = useCallback((id, patch) => setReceipts((prev) => prev.map((r) => r.id === id ? { ...r, ...patch } : r)), []);

  const addTransfer = useCallback((rec) => setTransfers((prev) => [rec, ...prev]), []);
  const patchTransfer = useCallback((id, patch) => setTransfers((prev) => prev.map((t) => t.id === id ? { ...t, ...patch } : t)), []);

  const addReservation = useCallback((rec) => setReservations((prev) => [rec, ...prev]), []);
  const patchReservation = useCallback((id, patch) => setReservations((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r))), []);

  // Sum of ACTIVE reservation quantities per item id.
  const reservedMap = useMemo(() => {
    const m = {};
    reservations.forEach((r) => {
      if (r.status === 'active' && r.item_id) m[r.item_id] = (m[r.item_id] || 0) + (Number(r.quantity) || 0);
    });
    return m;
  }, [reservations]);

  return (
    <InventoryContext.Provider value={{
      items, issues, receipts, transfers, balanceMap, loading, itemsLoading, movementsLoading, loadError, reload,
      upsertItem, removeItem,
      addIssue, patchIssue,
      addReceipt, patchReceipt,
      addTransfer, patchTransfer,
      reservations, reservedMap, addReservation, patchReservation,
    }}>
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventoryData() {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error('useInventoryData must be used within InventoryProvider');
  return ctx;
}