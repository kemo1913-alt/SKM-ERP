export function buildBalanceMap(items, issues, receipts) {
  const map = {};
  items.forEach((it) => { map[it.id] = Number(it.total) || 0; });
  receipts.forEach((r) => {
    if (!r.cancelled && r.item_id) map[r.item_id] = (map[r.item_id] || 0) + (Number(r.quantity) || 0);
  });
  issues.forEach((i) => {
    if (!i.cancelled && i.item_id) map[i.item_id] = (map[i.item_id] || 0) - (Number(i.quantity) || 0);
  });
  return map;
}

export function balanceOf(item, map) {
  return map?.[item.id] ?? (Number(item.total) || 0);
}

export function inDateRange(dateStr, from, to) {
  if (!from && !to) return true;
  if (!dateStr) return false;
  const t = new Date(dateStr).getTime();
  if (Number.isNaN(t)) return false;
  if (from && t < new Date(from).getTime()) return false;
  if (to) {
    const end = new Date(to);
    end.setHours(23, 59, 59, 999);
    if (t > end.getTime()) return false;
  }
  return true;
}

export function flowMaps(issues, receipts) {
  const inMap = {};
  const outMap = {};
  receipts.forEach((r) => {
    if (!r.cancelled && r.item_id) inMap[r.item_id] = (inMap[r.item_id] || 0) + (Number(r.quantity) || 0);
  });
  issues.forEach((i) => {
    if (!i.cancelled && i.item_id) outMap[i.item_id] = (outMap[i.item_id] || 0) + (Number(i.quantity) || 0);
  });
  return { inMap, outMap };
}

// Single-report export uses the same real XLSX writer as multi-sheet export.
export async function exportToExcel(filename, headers, rows) {
  return exportWorkbook(filename, [{ name: 'Report', headers, rows }]);
}

// Export a standards-compliant XLSX workbook rather than XML with an .xls extension.
// Only this backup export is changed; balance calculations and other exports still work as before.
export async function exportWorkbook(filename, sheets) {
  const { default: ExcelJS } = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'SKM-ERP';
  const names = new Set();
  for (const [index, sheet] of sheets.entries()) {
    const rawName = String(sheet.name || `Sheet${index + 1}`).replace(/[\\/?*:[\]]/g, '_').slice(0, 31) || `Sheet${index + 1}`;
    let name = rawName;
    let suffix = 1;
    while (names.has(name.toLowerCase())) {
      const tag = `_${suffix++}`;
      name = rawName.slice(0, 31 - tag.length) + tag;
    }
    names.add(name.toLowerCase());
    const ws = workbook.addWorksheet(name);
    ws.addRow(sheet.headers || []);
    ws.getRow(1).font = { bold: true };
    ws.views = [{ state: 'frozen', ySplit: 1 }];
    for (const row of sheet.rows || []) {
      ws.addRow(row.map((value) => {
        if (typeof value === 'number' && Number.isFinite(value)) return value;
        if (typeof value === 'boolean') return value;
        // Numeric-looking item codes must remain text, not lose leading zeroes.
        return value == null ? '' : String(value);
      }));
    }
  }
  const data = await workbook.xlsx.writeBuffer();
  const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const href = URL.createObjectURL(blob);
  try {
    const a = document.createElement('a');
    a.href = href;
    a.download = `${filename}.xlsx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    setTimeout(() => URL.revokeObjectURL(href), 30000);
  }
}
