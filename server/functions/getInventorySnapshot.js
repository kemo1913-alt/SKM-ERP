import { strip, readFilter } from '../helpers.js';

// Sort in JS by real timestamp: Mongo's own sort orders mixed value types
// (Date objects vs ISO strings vs missing) by TYPE first, which pushed newly
// created movements to the end of the list.
const ts = (r) => new Date(r.created_date || r.date || 0).getTime() || 0;
const newestFirst = (a, b) => ts(b) - ts(a);

export async function getInventorySnapshot(db, user, body) {
  const [items, issues, receipts, transfers] = await Promise.all([
    db.collection('Item').find(readFilter('Item', user)).toArray(),
    db.collection('IssueTransaction').find(readFilter('IssueTransaction', user)).toArray(),
    db.collection('ReceiptTransaction').find(readFilter('ReceiptTransaction', user)).toArray(),
    db.collection('TransferTransaction').find(readFilter('TransferTransaction', user)).toArray(),
  ]);

  const ci = items.map(strip);
  const iss = issues.map(strip).sort(newestFirst);
  const rec = receipts.map(strip).sort(newestFirst);
  const tr = transfers.map(strip).sort(newestFirst);

  const balances = {};
  ci.forEach((it) => { balances[it.id] = Number(it.total) || 0; });
  rec.forEach((r) => {
    if (!r.cancelled && r.item_id) balances[r.item_id] = (balances[r.item_id] || 0) + (Number(r.quantity) || 0);
  });
  iss.forEach((i) => {
    if (!i.cancelled && i.item_id) balances[i.item_id] = (balances[i.item_id] || 0) - (Number(i.quantity) || 0);
  });

  return {
    items: ci,
    balances,
    issues: iss,
    receipts: rec,
    transfers: tr,
  };
}
