// Shared CSV helpers (Excel/Sheets can save any sheet as CSV).

export function stripBom(s) {
    return s && s.charCodeAt(0) === 0xfeff ? s.slice(1) : s;
  }
  
  export function parseCSV(text) {
    text = stripBom(text || '');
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
      } else if (c === ',' || c === '\t' || c === ';') {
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
  
  export const norm = (s) => (s || '').trim().toLowerCase();
  
  export function findCol(headers, names) {
    return headers.findIndex((h) => names.includes(norm(h)));
  }
  
  export function findColAny(headers, primary, fallback = []) {
    const a = findCol(headers, primary);
    return a >= 0 ? a : findCol(headers, fallback);
  }