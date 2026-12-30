import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";
import { getDb, newId, strip, parseSort, readFilter, canCreate, isAdmin } from "../../shared/mongo.ts";

// Generic data-access layer over the external MongoDB. Replaces the Base44
// built-in entity SDK for all inventory entities. Enforces the same RLS rules
// the entity schemas declared: reads/create are warehouse-scoped for non-admins,
// updates and deletes are admin-only.

const ENTITIES = ["Item", "IssueTransaction", "ReceiptTransaction", "TransferTransaction", "StockTake"];

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const entity = body.entity;
    const op = body.op;
    if (!ENTITIES.includes(entity)) return Response.json({ error: "Invalid entity" }, { status: 400 });
    const db = await getDb();
    const col = db.collection(entity);

    if (op === "list") {
      let cur = col.find(readFilter(entity, user));
      const sort = parseSort(body.sort);
      if (Object.keys(sort).length) cur = cur.sort(sort);
      if (body.limit) cur = cur.limit(Number(body.limit));
      if (body.skip) cur = cur.skip(Number(body.skip));
      const arr = (await cur.toArray()).map(strip);
      return Response.json(arr);
    }

    if (op === "filter") {
      const rf = readFilter(entity, user);
      const filter = body.query ? { $and: [body.query, rf] } : rf;
      let cur = col.find(filter);
      const sort = parseSort(body.sort);
      if (Object.keys(sort).length) cur = cur.sort(sort);
      if (body.limit) cur = cur.limit(Number(body.limit));
      const arr = (await cur.toArray()).map(strip);
      return Response.json(arr);
    }

    if (op === "get") {
      const doc = await col.findOne({ id: body.id, ...readFilter(entity, user) });
      return Response.json(doc ? strip(doc) : null);
    }

    if (op === "create") {
      const data = body.data || {};
      if (!canCreate(entity, user, data)) {
        return Response.json({ error: "لا تملك صلاحية الإنشاء في هذا المخزن" }, { status: 403 });
      }
      const now = new Date().toISOString();
      const doc = { ...data, id: newId(), created_date: now, updated_date: now, created_by_id: user.id };
      await col.insertOne(doc);
      return Response.json(strip(doc));
    }

    if (op === "bulkCreate") {
      const records = Array.isArray(body.records) ? body.records : [];
      for (const r of records) {
        if (!canCreate(entity, user, r)) {
          return Response.json({ error: "لا تملك صلاحية الإنشاء في هذا المخزن" }, { status: 403 });
        }
      }
      const now = new Date().toISOString();
      const docs = records.map((r) => ({ ...r, id: newId(), created_date: now, updated_date: now, created_by_id: user.id }));
      if (docs.length) await col.insertMany(docs);
      return Response.json(docs.map(strip));
    }

    if (op === "update") {
      if (!isAdmin(user)) return Response.json({ error: "التحديث متاح للأدمن فقط" }, { status: 403 });
      const data = { ...(body.data || {}) };
      delete data.id; delete data._id; delete data.created_by_id; delete data.created_date;
      data.updated_date = new Date().toISOString();
      const res = await col.findOneAndUpdate({ id: body.id }, { $set: data }, { returnDocument: "after" });
      return Response.json(res ? strip(res) : null);
    }

    if (op === "updateMany") {
      if (!isAdmin(user)) return Response.json({ error: "التحديث متاح للأدمن فقط" }, { status: 403 });
      const res = await col.updateMany(body.query || {}, body.update || {});
      return Response.json({ modified: res.modifiedCount });
    }

    if (op === "delete") {
      if (!isAdmin(user)) return Response.json({ error: "الحذف متاح للأدمن فقط" }, { status: 403 });
      await col.deleteOne({ id: body.id });
      return Response.json({ ok: true });
    }

    if (op === "deleteMany") {
      if (!isAdmin(user)) return Response.json({ error: "الحذف متاح للأدمن فقط" }, { status: 403 });
      const res = await col.deleteMany(body.query || {});
      return Response.json({ deleted: res.deletedCount });
    }

    return Response.json({ error: "Unknown op: " + op }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message || String(error) }, { status: 500 });
  }
}