// سكربت تحميل بيانات الأصناف من ملف CSV إلى قاعدة البيانات المحلية
// يُنفّذ بعد كل تشغيل للسيرفر المحلي:  cat ./src/seed.ts | npx base44 exec --local
// المصدر: ملف Main110.csv (1210 صف) — يسحب من الرابط العام تلقائيًا

const CSV_URL = "https://media.base44.com/files/public/6a92a5cbde066f91fd96c788/7e081ae3d_Main110.csv";

// محلل CSV بسيط يدعم الحقول المُحاطة بعلامات اقتباس
function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += c;
    } else {
      if (c === '"') inQuotes = true;
      else if (c === ",") { row.push(field); field = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field); field = "";
        if (row.some(v => v.trim() !== "")) rows.push(row);
        row = [];
      } else field += c;
    }
  }
  if (field !== "" || row.length) { row.push(field); if (row.some(v => v.trim() !== "")) rows.push(row); }
  return rows;
}

console.log("جلب ملف CSV...");
const res = await fetch(CSV_URL);
if (!res.ok) throw new Error("فشل جلب الملف: " + res.status);
const text = await res.text();

const rows = parseCSV(text);
const header = rows.shift().map(h => h.replace(/^\uFEFF/, "").trim());

// أعمدة الملف: Locator(0), Locator(1), SUBINV(2), Warehouse(3), Category(4), UOM(5), Code(6), Description(7), Quantity(8), Totall(9)
const items = rows.map(r => ({
  code: String(r[6] ?? "").trim(),
  description: String(r[7] ?? "").trim(),
  locator: String(r[1] ?? "").trim(),
  subinv: String(r[2] ?? "").trim(),
  category: String(r[4] ?? "").trim(),
  uom: String(r[5] ?? "").trim(),
  warehouse: String(r[3] ?? "").trim() || "110",
  total: Number(r[8] ?? 0) || 0,
})).filter(it => it.code !== "");

console.log(`عدد الأصناف المراد تحميلها: ${items.length}`);

// تحميل على دفعات (500 في كل مرة)
const BATCH = 500;
let created = 0;
for (let i = 0; i < items.length; i += BATCH) {
  const batch = items.slice(i, i + BATCH);
  await base44.entities.Item.bulkCreate(batch);
  created += batch.length;
  console.log(`تم تحميل ${created} / ${items.length}`);
}

console.log("اكتمل تحميل بيانات الأصناف بنجاح ✅");