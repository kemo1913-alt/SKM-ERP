import { newId, isAdmin } from '../helpers.js';

const CSV_URL = 'https://media.base44.com/files/public/6a92a5cbde066f91fd96c788/7e081ae3d_Main110.csv';

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += c;
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      row.push(field); field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((v) => v.trim() !== '')) rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); if (row.some((v) => v.trim() !== '')) rows.push(row); }
  return rows;
}

export async function seedItems(db, user, body) {
  if (!isAdmin(user)) throw new Error('الأدمن فقط يمكنه تشغيل التحميل');
  const col = db.collection('Item');

  const res = await fetch(CSV_URL);
  if (!res.ok) throw new Error('فشل جلب ملف CSV: ' + res.status);
  const text = await res.text();
  const rows = parseCSV(text);
  rows.shift();

  const items = rows.map((r) => ({
    code: String(r[6] ?? '').trim(),
    description: String(r[7] ?? '').trim(),
    locator: String(r[1] ?? '').trim(),
    subinv: String(r[2] ?? '').trim(),
    category: String(r[4] ?? '').trim(),
    uom: String(r[5] ?? '').trim(),
    warehouse: String(r[3] ?? '').trim() || '110',
    total: Number(r[8] ?? 0) || 0,
  })).filter((it) => it.code !== '');

  const existing = new Set((await col.find({}, { projection: { code: 1 } }).toArray()).map((d) => d.code));
  const fresh = items.filter((it) => !existing.has(it.code));

  const now = new Date().toISOString();
  const docs = fresh.map((it) => ({
    ...it, id: newId(), created_date: now, updated_date: now, created_by_id: user.id,
  }));
  if (docs.length) await col.insertMany(docs);

  return {
    total_csv: items.length,
    already_existing: items.length - fresh.length,
    inserted: docs.length,
  };
}