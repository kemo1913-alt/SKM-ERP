import { useMemo, useRef, useState } from 'react';
import { mongoEntities } from '@/lib/mongoEntities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

function stripBom(s) {
  return s.charCodeAt(0) === 0xfeff ? s.slice(1) : s;
}

function parseCSV(text) {
  text = stripBom(text);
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

const norm = (s) => (s || '').trim().toLowerCase();

function findCol(headers, names) {
  return headers.findIndex((h) => names.includes(norm(h)));
}

function mapRows(rows) {
  if (!rows.length) return { records: [], headers: [] };
  const headers = rows[0].map((h) => h.trim());
  const cCode = findCol(headers, ['code', 'الكود', 'item code', 'رمز', 'item']);
  const cDesc = findCol(headers, ['description', 'desc', 'الوصف', 'البيان', 'name']);
  const cLoc = findCol(headers, ['locator', 'location', 'الموقع', 'الموقع الفعلي']);
  const cSub = findCol(headers, ['subinv', 'sub-inv', 'sub inventory', 'subinventory', 'المخزن الفرعي', 'subinventory']);
  const cCat = findCol(headers, ['category', 'الفئة', 'التصنيف', 'group']);
  const cUom = findCol(headers, ['uom', 'unit', 'الوحدة', 'وحدة القياس']);
  const cTot = findCol(headers, ['total', 'quantity', 'qty', 'الكمية', 'quantity (total)', 'الرصيد', 'opening', 'رصيد افتتاحي', 'balance']);
  const cWh = findCol(headers, ['warehouse', 'wh', 'المخزن', 'المستودع']);

  const records = [];
  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const get = (idx) => (idx >= 0 ? (row[idx] || '').trim() : '');
    const code = get(cCode);
    if (!code) continue;
    records.push({
      code,
      description: get(cDesc),
      locator: get(cLoc),
      subinv: get(cSub),
      category: get(cCat),
      uom: get(cUom),
      total: Number(get(cTot)) || 0,
      warehouse: get(cWh) || 'SK02',
    });
  }
  return { records, headers };
}

const CHUNK = 500;

export default function ImportItemsDialog({ open, onOpenChange, onDone }) {
  const { toast } = useToast();
  const [records, setRecords] = useState([]);
  const [fileName, setFileName] = useState('');
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [result, setResult] = useState(null);
  const inputRef = useRef(null);

  const reset = () => {
    setRecords([]); setFileName(''); setImporting(false); setProgress({ done: 0, total: 0 }); setResult(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleFile = async (file) => {
    reset();
    if (!file) return;
    setFileName(file.name);
    const text = await file.text();
    const { records: recs } = mapRows(parseCSV(text));
    setRecords(recs);
    if (!recs.length) toast({ title: 'لم يتم العثور على بيانات صالحة', variant: 'destructive' });
  };

  const run = async () => {
    if (!records.length) return;
    setImporting(true);
    setProgress({ done: 0, total: records.length });
    let created = 0;
    let failed = 0;
    try {
      for (let i = 0; i < records.length; i += CHUNK) {
        const batch = records.slice(i, i + CHUNK);
        try {
          await mongoEntities.Item.bulkCreate(batch);
          created += batch.length;
        } catch {
          failed += batch.length;
        }
        setProgress({ done: Math.min(i + CHUNK, records.length), total: records.length });
      }
      setResult({ created, failed });
      toast({ title: `تم استيراد ${created} صنف${failed ? ` (${failed} فشل)` : ''}` });
      onDone?.();
    } catch (e) {
      toast({ title: 'حدث خطأ أثناء الاستيراد', description: String(e.message || e), variant: 'destructive' });
    } finally {
      setImporting(false);
    }
  };

  const close = () => { if (!importing) { reset(); onOpenChange?.(false); } };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-indigo-600" />
            استيراد أصناف من ملف CSV
          </DialogTitle>
          <DialogDescription>
            يجب أن يحتوي الملف على عمود Code على الأقل. الأعمدة المدعومة: Code, Description, Locator, Subinv, Category, UOM, Total, Warehouse.
            إذا لم يوجد عمود Warehouse يُعتمد SK02.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {!result ? (
            <>
              <div className="rounded-lg border-2 border-dashed border-border hover:border-indigo-400 transition-colors p-6 text-center">
                <input
                  ref={inputRef}
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
                <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <Button variant="outline" onClick={() => inputRef.current?.click()} disabled={importing}>
                  اختر ملف CSV
                </Button>
                {fileName && <p className="text-sm text-muted-foreground mt-2">{fileName}</p>}
              </div>

              {records.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">معاينة البيانات</span>
                    <Badge variant="secondary">{records.length} صنف</Badge>
                  </div>
                  {importing && (
                    <div className="space-y-1">
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full bg-indigo-600 transition-all" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
                      </div>
                      <p className="text-xs text-muted-foreground">{progress.done} / {progress.total}</p>
                    </div>
                  )}
                  <div className="max-h-48 overflow-auto rounded-lg border border-border">
                    <table className="w-full text-xs">
                      <thead className="bg-muted sticky top-0">
                        <tr>
                          <th className="px-2 py-1.5 text-start font-semibold text-muted-foreground">Code</th>
                          <th className="px-2 py-1.5 text-start font-semibold text-muted-foreground">Description</th>
                          <th className="px-2 py-1.5 text-start font-semibold text-muted-foreground">Subinv</th>
                          <th className="px-2 py-1.5 text-end font-semibold text-muted-foreground">Total</th>
                          <th className="px-2 py-1.5 text-start font-semibold text-muted-foreground">Warehouse</th>
                        </tr>
                      </thead>
                      <tbody>
                        {records.slice(0, 50).map((r, idx) => (
                          <tr key={idx} className="border-t border-border/60">
                            <td className="px-2 py-1 font-medium">{r.code}</td>
                            <td className="px-2 py-1 text-muted-foreground max-w-[180px] truncate">{r.description}</td>
                            <td className="px-2 py-1 text-muted-foreground">{r.subinv}</td>
                            <td className="px-2 py-1 text-end tabular-nums">{r.total}</td>
                            <td className="px-2 py-1 text-muted-foreground">{r.warehouse}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {records.length > 50 && <p className="px-2 py-1.5 text-xs text-muted-foreground">... و {records.length - 50} صنف آخر</p>}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="py-6 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <div className="text-lg font-semibold">اكتمل الاستيراد</div>
              <div className="flex justify-center gap-4 text-sm">
                <span className="text-emerald-600">تم إنشاء: {result.created}</span>
                {result.failed > 0 && <span className="text-rose-600 flex items-center gap-1"><AlertCircle className="w-4 h-4" />فشل: {result.failed}</span>}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          {!result ? (
            <>
              <Button variant="outline" onClick={close} disabled={importing}>إلغاء</Button>
              <Button onClick={run} disabled={importing || !records.length}>
                {importing ? 'جارٍ الاستيراد...' : `استيراد ${records.length || ''} صنف`}
              </Button>
            </>
          ) : (
            <Button onClick={close}>تم</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}