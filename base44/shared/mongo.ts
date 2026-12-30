import { MongoClient } from "npm:mongodb@6";
import { secrets } from "base44:runtime";

// Shared MongoDB access + Row-Level-Security helpers used by every
// backend function that touches the external inventory database.
// The Base44 built-in entities are no longer the source of truth — all
// inventory data (Items, Issue/Receipt/Transfer transactions, StockTake)
// now lives in the external MongoDB owned by the app owner.

let _client = null;

export async function getDb() {
  // If a cached client exists but is broken (topology closed after a
  // failed connect), drop it so the next call opens a fresh connection
  // instead of reusing a dead one and masking the real error.
  if (_client) {
    try {
      return _client.db();
    } catch {
      _client = null;
    }
  }
  if (!_client) {
    const uri = secrets.get("MONGODB_URI");
    if (!uri) throw new Error("MONGODB_URI secret not set");
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 15000 });
    await client.connect();
    _client = client;
  }
  return _client.db();
}

export function newId() {
  return crypto.randomUUID();
}

export function strip(doc) {
  if (!doc) return doc;
  const { _id, ...rest } = doc;
  return rest;
}

export function parseSort(sort) {
  const out = {};
  if (!sort) return out;
  const arr = Array.isArray(sort) ? sort : [sort];
  for (const f of arr) {
    if (typeof f !== "string") continue;
    const desc = f.startsWith("-");
    out[desc ? f.slice(1) : f] = desc ? -1 : 1;
  }
  return out;
}

export function isAdmin(user) {
  return user?.role === "admin";
}

export function userWarehouse(user) {
  return user?.warehouse ?? user?.data?.warehouse ?? null;
}

// RLS read filter — non-admin users only see their own warehouse's records.
export function readFilter(entity, user) {
  if (isAdmin(user)) return {};
  const wh = userWarehouse(user);
  if (entity === "TransferTransaction") {
    return { $or: [{ from_warehouse: wh }, { to_warehouse: wh }] };
  }
  return { warehouse: wh };
}

// RLS create check — non-admin users can only create records in their warehouse.
export function canCreate(entity, user, data) {
  if (isAdmin(user)) return true;
  const wh = userWarehouse(user);
  if (entity === "TransferTransaction") return data?.from_warehouse === wh;
  return data?.warehouse === wh;
}