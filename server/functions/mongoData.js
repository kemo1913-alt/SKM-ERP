import { newId, strip, parseSort, readFilter, canCreate, isAdmin } from '../helpers.js';

const ENTITIES = ['Item', 'IssueTransaction', 'ReceiptTransaction', 'TransferTransaction', 'StockTake'];

export async function mongoData(db, user, body) {
  const entity = body.entity;
  const op = body.op;
  if (!ENTITIES.includes(entity)) throw new Error('Invalid entity');
  const col = db.collection(entity);

  if (op === 'list') {
    let cur = col.find(readFilter(entity, user));
    const sort = parseSort(body.sort);
    if (Object.keys(sort).length) cur = cur.sort(sort);
    if (body.limit) cur = cur.limit(Number(body.limit));
    if (body.skip) cur = cur.skip(Number(body.skip));
    return (await cur.toArray()).map(strip);
  }

  if (op === 'filter') {
    const rf = readFilter(entity, user);
    const filter = body.query ? { $and: [body.query, rf] } : rf;
    let cur = col.find(filter);
    const sort = parseSort(body.sort);
    if (Object.keys(sort).length) cur = cur.sort(sort);
    if (body.limit) cur = cur.limit(Number(body.limit));
    return (await cur.toArray()).map(strip);
  }

  if (op === 'get') {
    const doc = await col.findOne({ id: body.id, ...readFilter(entity, user) });
    return doc ? strip(doc) : null;
  }

  if (op === 'create') {
    const data = body.data || {};
    if (!canCreate(entity, user, data)) throw new Error('لا تملك صلاحية الإنشاء في هذا المخزن');
    const now = new Date().toISOString();
    const doc = { ...data, id: newId(), created_date: now, updated_date: now, created_by_id: user.id };
    await col.insertOne(doc);
    return strip(doc);
  }

  if (op === 'bulkCreate') {
    if (
      ['Item', 'StockTake'].includes(entity) &&
      !isAdmin(user) &&
      user.perm_import !== true
    ) {
      throw new Error('ليس لديك صلاحية استيراد Excel / CSV');
    }
    const records = Array.isArray(body.records) ? body.records : [];
    for (const r of records) {
      if (!canCreate(entity, user, r)) throw new Error('لا تملك صلاحية الإنشاء في هذا المخزن');
    }
    const now = new Date().toISOString();
    const docs = records.map((r) => ({ ...r, id: newId(), created_date: now, updated_date: now, created_by_id: user.id }));
    if (docs.length) await col.insertMany(docs);
    return docs.map(strip);
  }

  if (op === 'update') {
    if (!isAdmin(user)) throw new Error('التحديث متاح للأدمن فقط');
    const data = { ...(body.data || {}) };
    delete data.id; delete data._id; delete data.created_by_id; delete data.created_date;
    data.updated_date = new Date().toISOString();
    const res = await col.findOneAndUpdate({ id: body.id }, { $set: data }, { returnDocument: 'after' });
    return res ? strip(res) : null;
  }

  if (op === 'updateMany') {
    if (!isAdmin(user)) throw new Error('التحديث متاح للأدمن فقط');
    const res = await col.updateMany(body.query || {}, body.update || {});
    return { modified: res.modifiedCount };
  }

  if (op === 'delete') {
    if (!isAdmin(user)) throw new Error('الحذف متاح للأدمن فقط');
    await col.deleteOne({ id: body.id });
    return { ok: true };
  }

  if (op === 'deleteMany') {
    if (!isAdmin(user)) throw new Error('الحذف متاح للأدمن فقط');
    const res = await col.deleteMany(body.query || {});
    return { deleted: res.deletedCount };
  }

  throw new Error('Unknown op: ' + op);
}