import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";
import { getDb, strip, readFilter } from "../../shared/mongo.ts";

// Loads the full inventory snapshot (items + computed balances + recent
// movements) from the external MongoDB in a single call. Reads are
// warehouse-scoped (RLS) for non-admin users.

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const db = await getDb();
    const [items, issues, receipts, transfers] = await Promise.all([
      db.collection("Item").find(readFilter("Item", user)).toArray(),
      db.collection("IssueTransaction").find(readFilter("IssueTransaction", user)).toArray(),
      db.collection("ReceiptTransaction").find(readFilter("ReceiptTransaction", user)).toArray(),
      db.collection("TransferTransaction").find(readFilter("TransferTransaction", user)).toArray(),
    ]);

    const ci = items.map(strip);
    const iss = issues.map(strip);
    const rec = receipts.map(strip);
    const tr = transfers.map(strip);

    // Current balance per item = opening total + receipts - issues (non-cancelled).
    const balances = {};
    ci.forEach((it) => { balances[it.id] = Number(it.total) || 0; });
    rec.forEach((r) => {
      if (!r.cancelled && r.item_id) balances[r.item_id] = (balances[r.item_id] || 0) + (Number(r.quantity) || 0);
    });
    iss.forEach((i) => {
      if (!i.cancelled && i.item_id) balances[i.item_id] = (balances[i.item_id] || 0) - (Number(i.quantity) || 0);
    });

    return Response.json({
      items: ci,
      balances,
      issues: iss.slice(0, 1000),
      receipts: rec.slice(0, 1000),
      transfers: tr.slice(0, 1000),
    });
  } catch (error) {
    return Response.json({ error: error.message || String(error) }, { status: 500 });
  }
}