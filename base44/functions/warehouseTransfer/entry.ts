import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";
import { getDb, newId, strip, isAdmin } from "../../shared/mongo.ts";

const WAITING_AREA = "Waiting Area";
const WAREHOUSES = ["SK02", "SK01", "110"];

// Warehouse-to-warehouse transfer, fully backed by the external MongoDB.
// Creates a TransferTransaction + linked Issue (source) + Receipt (dest),
// auto-creating the destination Item row if needed.

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const admin = isAdmin(user);
    const permExternal = user.perm_transfer_external ?? user.data?.perm_transfer_external;
    if (!admin && !permExternal) return Response.json({ error: "لا تملك صلاحية النقل بين المخازن" }, { status: 403 });
    const userWh = user.warehouse ?? user.data?.warehouse;
    const db = await getDb();
    const actor = user.email || "";

    if (body.action === "cancel") {
      const t = strip(await db.collection("TransferTransaction").findOne({ id: body.transfer_id }));
      if (!t) return Response.json({ error: "التحويل غير موجود" }, { status: 404 });
      if (!admin && t.from_warehouse !== userWh) return Response.json({ error: "لا يمكن إلغاء تحويل من مخزن آخر" }, { status: 403 });
      if (t.cancelled) return Response.json({ error: "التحويل ملغى مسبقاً" }, { status: 400 });
      const now = new Date().toISOString();
      await db.collection("TransferTransaction").updateOne(
        { id: t.id },
        { $set: { cancelled: true, cancelled_date: now, updated_date: now } }
      );
      const linkedIssues = (await db.collection("IssueTransaction").find({ transfer_id: t.id }).toArray()).map(strip);
      const linkedReceipts = (await db.collection("ReceiptTransaction").find({ transfer_id: t.id }).toArray()).map(strip);
      for (const i of linkedIssues) {
        if (!i.cancelled) await db.collection("IssueTransaction").updateOne(
          { id: i.id },
          { $set: { cancelled: true, cancelled_date: now, updated_date: now } }
        );
      }
      for (const r of linkedReceipts) {
        if (!r.cancelled) await db.collection("ReceiptTransaction").updateOne(
          { id: r.id },
          { $set: { cancelled: true, cancelled_date: now, updated_date: now } }
        );
      }
      return Response.json({
        transfer: { id: t.id, cancelled: true, cancelled_date: now },
        issues: linkedIssues.map((i) => ({ id: i.id, cancelled: true, cancelled_date: now })),
        receipts: linkedReceipts.map((r) => ({ id: r.id, cancelled: true, cancelled_date: now })),
      });
    }

    // create
    const q = Number(body.quantity);
    if (!q || q <= 0) return Response.json({ error: "أدخل كمية صحيحة" }, { status: 400 });
    const toWarehouse = body.to_warehouse;
    if (!WAREHOUSES.includes(toWarehouse)) return Response.json({ error: "مخزن وجهة غير صالح" }, { status: 400 });
    const source = strip(await db.collection("Item").findOne({ id: body.source_item_id }));
    if (!source) return Response.json({ error: "الصنف غير موجود" }, { status: 404 });
    if (!admin && source.warehouse !== userWh) return Response.json({ error: "لا يمكن النقل من مخزن آخر" }, { status: 403 });
    if (source.warehouse === toWarehouse) return Response.json({ error: "لا يمكن النقل لنفس المخزن" }, { status: 400 });

    const issues = (await db.collection("IssueTransaction").find({ item_id: source.id }).toArray()).map(strip);
    const receipts = (await db.collection("ReceiptTransaction").find({ item_id: source.id }).toArray()).map(strip);
    const bal = (source.total || 0)
      + receipts.filter((r) => !r.cancelled).reduce((s, r) => s + (r.quantity || 0), 0)
      - issues.filter((i) => !i.cancelled).reduce((s, i) => s + (i.quantity || 0), 0);
    if (q > bal) return Response.json({ error: "الرصيد غير كافٍ", balance: bal }, { status: 400 });

    const toLocator = body.to_locator || WAITING_AREA;
    let dest = strip(await db.collection("Item").findOne({ code: source.code, warehouse: toWarehouse, subinv: WAITING_AREA }));
    if (!dest) {
      const now0 = new Date().toISOString();
      dest = {
        id: newId(), code: source.code, description: source.description, locator: toLocator,
        subinv: WAITING_AREA, category: source.category, uom: source.uom, warehouse: toWarehouse, total: 0,
        created_date: now0, updated_date: now0, created_by_id: user.id,
      };
      await db.collection("Item").insertOne({ ...dest });
    }

    const now = new Date().toISOString();
    const tr = {
      id: newId(), item_id: source.id, dest_item_id: dest.id, code: source.code, description: source.description,
      from_locator: source.locator, to_locator: toLocator, from_warehouse: source.warehouse,
      to_warehouse: toWarehouse, from_subinv: source.subinv, to_subinv: WAITING_AREA,
      transfer_type: "external", quantity: q, date: now, notes: body.notes || "", cancelled: false,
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
      db.collection("TransferTransaction").insertOne({ ...tr }),
      db.collection("IssueTransaction").insertOne({ ...iss }),
      db.collection("ReceiptTransaction").insertOne({ ...rec }),
    ]);
    return Response.json({ transfer: tr, issue: iss, receipt: rec, dest_item: dest });
  } catch (error) {
    return Response.json({ error: error.message || String(error) }, { status: 500 });
  }
}