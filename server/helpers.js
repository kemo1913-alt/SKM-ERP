import crypto from 'node:crypto';

export const newId = () => crypto.randomUUID();

export const strip = (doc) => {
  if (!doc) return doc;
  const { _id, ...rest } = doc;
  return rest;
};

export const parseSort = (sort) => {
  const out = {};
  if (!sort) return out;
  const arr = Array.isArray(sort) ? sort : [sort];
  for (const f of arr) {
    if (typeof f !== 'string') continue;
    const desc = f.startsWith('-');
    out[desc ? f.slice(1) : f] = desc ? -1 : 1;
  }
  return out;
};

export const isAdmin = (user) => user?.role === 'admin';

export const userWarehouse = (user) => user?.warehouse ?? null;

// Non-admin users assigned the special warehouse 'ALL' see and operate on
// every warehouse, without gaining admin-only rights (edit/cancel/delete).
export const seesAllWarehouses = (user) => userWarehouse(user) === 'ALL';

// RLS read filter — non-admin users only see their own warehouse's records.
export const readFilter = (entity, user) => {
  if (isAdmin(user) || seesAllWarehouses(user)) return {};
  const wh = userWarehouse(user);
  if (entity === 'TransferTransaction') {
    return { $or: [{ from_warehouse: wh }, { to_warehouse: wh }] };
  }
  return { warehouse: wh };
};

// RLS create check — non-admin users can only create records in their warehouse.
export const canCreate = (entity, user, data) => {
  if (isAdmin(user) || seesAllWarehouses(user)) return true;
  const wh = userWarehouse(user);
  if (entity === 'TransferTransaction') return data?.from_warehouse === wh;
  return data?.warehouse === wh;
};