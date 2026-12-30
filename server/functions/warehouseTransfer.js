import { newId, strip, isAdmin } from '../helpers.js';

const WAITING_AREA = 'Waiting Area';
const WAREHOUSES = ['SK02', 'SK01', '110'];

export async function warehouseTransfer(db, user, body) {
  const admin = isAdmin(user);
  const permExternal = user.perm_transfer_external ?? false;
  if (!admin && !permExternal) throw new Error('لا تملك صلاحية النقل بين المخازن');
  const userWh = user.warehouse ?? null;
  const actor = user.email || '';

  if (body.action === 'cancel') {
    const t = strip(await db.collection('TransferTransaction').findOne({ id: body.transfer_id }));
    if (!t) throw new Error('التحويل غير موجود');
    if (!admin && t.from_warehouse !== userWh) throw new Error('لا يمكن إلغاء تحويل من مخزن آخر');
    if (t.cancelled) throw new Error('التحويل ملغى مسبقاً');
    const now = new Date().toISOString();
    await db.collection('TransferTransaction').updateOne(
      { id: t.id },
      { $set: { cancelled: true, cancelled_date: now, updated_date: now } }
    );
    const linkedIssues = (await db.collection('IssueTransaction').find({ transfer_id: t.id }).toArray()).map(strip);
    const linkedReceipts = (await db.collection('ReceiptTransaction').find({ transfer_id: t.id }).toArray()).map(strip);
    for (const i of linkedIssues) {
      if (!i.cancelled) await db.collection('IssueTransaction').updateOne(
        { id: i.id },
        { $set: { cancelled: true, cancelled_date: now, updated_date: now } }
      );
    }
    for (const r of linkedReceipts) {
      if (!r.cancelled) await db.collection('ReceiptTransaction').updateOne(
        { id: r.id },
        { $set: { cancelled: true, cancelled_date: now, updated_date: now } }
      );
    }
    return {
      transfer: { id: t.id, cancelled: true, cancelled_date: now },
      issues: linkedIssues.map((i) => ({ id: i.id, cancelled: true, cancelled_date: now })),
      receipts: linkedReceipts.map((r) => ({ id: r.id, cancelled: true, cancelled_date: now })),
    };
  }

  // create
  const q = Number(body.quantity);
  if (!q || q <= 0) throw new Error('أدخل كمية صحيحة');
  const toWarehouse = body.to_warehouse;
  if (!WAREHOUSES.includes(toWarehouse)) throw new Error('مخزن وجهة غير صالح');
  const source = strip(await db.collection('Item').findOne({ id: body.source_item_id }));
  if (!source) throw new Error('الصنف غير موجود');
  if (!admin && source.warehouse !== userWh) throw new Error('لا يمكن النقل من مخزن آخر');
  if (source.warehouse === toWarehouse) throw new Error('لا يمكن النقل لنفس المخزن');

  const issues = (await db.collection('IssueTransaction').find({ item_id: source.id }).toArray()).map(strip);
  const receipts = (await db.collection('ReceiptTransaction').find({ item_id: source.id }).toArray()).map(strip);
  const bal = (source.total || 0)
    + receipts.filter((r) => !r.cancelled).reduce((s, r) => s + (r.quantity || 0), 0)
    - issues.filter((i) => !i.cancelled).reduce((s, i) => s + (i.quantity || 0), 0);
  if (q > bal) throw new Error('الرصيد غير كافٍ');

  const toLocator = body.to_locator || WAITING_AREA;
  let dest = strip(await db.collection('Item').findOne({ code: source.code, warehouse: toWarehouse, subinv: WAITING_AREA }));
  if (!dest) {
    const now0 = new Date().toISOString();
    dest = {
      id: newId(), code: source.code, description: source.description, locator: toLocator,
      subinv: WAITING_AREA, category: source.category, uom: source.uom, warehouse: toWarehouse, total: 0,
      created_date: now0, updated_date: now0, created_by_id: user.id,
    };
    await db.collection('Item').insertOne({ ...dest });
  }

  const now = new Date().toISOString();
  const tr = {
    id: newId(), item_id: source.id, dest_item_id: dest.id, code: source.code, description: source.description,
    from_locator: source.locator, to_locator: toLocator, from_warehouse: source.warehouse,
    to_warehouse: toWarehouse, from_subinv: source.subinv, to_subinv: WAITING_AREA,
    transfer_type: 'external', quantity: q, date: now, notes: body.notes || '', cancelled: false,
    created_by_name: actor, created_date: now, updated_date: now, created_by_id: user.id,
  };
  const iss = {
    id: newId(), item_id: source.id, code: source.code, description: source.description, locator: source.locator,
    warehouse: source.warehouse, quantity: q, date: now,
    notes: `نقل بين المخازن -> ${toWarehouse} / ${WAITING_AREA}`,
    created_by_name: actor, is_transfer: true, transfer_id: tr.id, cancelled: false,
    created_date: now, updated_date: now, created_by_id: user.id,
  };
  const rec = {
    id: newId(), item_id: dest.id, code: source.code, description: source.description, locator: toLocator,
    warehouse: toWarehouse, quantity: q, date: now,
    notes: `نقل بين المخازن من ${source.warehouse} / ${source.locator}`,
    created_by_name: actor, is_transfer: true, transfer_id: tr.id, cancelled: false,
    created_date: now, updated_date: now, created_by_id: user.id,
  };
  await Promise.all([
    db.collection('TransferTransaction').insertOne({ ...tr }),
    db.collection('IssueTransaction').insertOne({ ...iss }),
    db.collection('ReceiptTransaction').insertOne({ ...rec }),
  ]);
  return { transfer: tr, issue: iss, receipt: rec, dest_item: dest };
}