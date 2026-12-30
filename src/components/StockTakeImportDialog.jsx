import { useMemo, useRef, useState } from 'react';
import { mongoEntities } from '@/lib/mongoEntities';
import { balanceOf } from '@/lib/inventory';
import { parseCSV, findColAny } from '@/lib/csv';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { actorName } from '@/lib/permissions';
import { useLang } from '@/lib/i18n';

const CODE = ['code', 'item code', 'item', 'الكود', 'كود الصنف', 'رمز'];
const DESC = ['description', 'desc', 'name', 'الوصف', 'اسم الصنف', 'الصنف', 'البيان'];
const LOC = ['locator', 'location', 'الموقع', 'الموقع الفعلي'];
const COUNTED = ['counted', 'counted quantity', 'actual', 'actual qty', 'physical', 'الرصيد الفعلي', 'الكمية الفعلية', 'الجرد الفعلي', 'العدد الفعلي'];
const COUNTED_FALLBACK = ['qty', 'quantity', 'balance', 'total', 'الكمية', 'الرصيد'];

const CHUNK = 500;

export default function StockTakeImportDialog({ open, onOpenChange, items, balanceMap, user, onDone }) {
  const { t } = useLang();
  const { toast } = useToast();
  const [rows, setRows] = useState([]);
  const [fileName, setFileName] = useState('');
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(null);
  const inputRef = useRef(null);

  const reset = () => {
    setRows([]); setFileName(''); setSaving(false); setDone(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const byCode = useMemo(() => {
    const m = new Map();
    (items || []).forEach((i) => {
      const k = String(i.code || '').trim().toLowerCase();
      if (k && !m.has(k)) m.set(k, i);
    });
    return m;
  }, [items]);

  const handleFile = async (file) => {
    reset();
    if (!file) return;
    setFileName(file.name);
    const text = await file.text();
    const table = parseCSV(text);
    if (table.length < 2) {
      toast({ title: t('الملف فارغ أو بدون صف عناوين'), variant: 'destructive' });
      return;
    }
    const headers = table[0].map((h) => (h || '').trim());
    const cCode = findColAny(headers, CODE);
    const cDesc = findColAny(headers, DESC);
    const cLoc = findColAny(headers, LOC);
    const cCount = findColAny(headers, COUNTED, COUNTED_FALLBACK);

    if (cCode < 0 || cCount < 0) {
      toast({ title: t('الملف يجب أن يحتوي على عمود Code وعمود الرصيد الفعلي'), variant: 'destructive' });
      return;
    }

    const parsed = [];
    const missing = [];
    for (let r = 1; r < table.length; r++) {
      const row = table[r];
      const get = (idx) => (idx >= 0 ? (row[idx] || '').trim() : '');
      const code = get(cCode);
      if (!code) continue;
      const item = byCode.get(code.toLowerCase());
      const raw = get(cCount).replace(/,/g, '');
      const counted = Number(raw);
      if (!item || raw === '' || Number.isNaN(counted)) { missing.push(code); continue; }
      const system = balanceOf(item, balanceMap);
      parsed.push({
        item,
        counted,
        system,
        diff: counted - system,
        locator: get(cLoc) || item.locator,
        description: get(cDesc) || item.description,
      });
    }
    setRows(parsed);
    if (!parsed.length) toast({ title: t('لم يتم مطابقة أي صنف مع قاعدة البيانات'), variant: 'destructive' });
    else if (missing.length) toast({ title: `${missing.length} ${t('كود غير موجود أو كمية غير صحيحة وتم تجاهله')}` });
  };

  const save = async () => {
    if (!rows.length) return;
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const payload = rows.map((r) => ({
        item_id: r.item.id, code: r.item.code, description: r.description, locator: r.locator,
        warehouse: r.item.warehouse, subinv: r.item.subinv,
        system_balance: r.system, counted_quantity: r.counted, difference: r.diff,
        reason: t('جرد فعلي من شيت Excel'), notes: fileName, status: 'pending',
        counted_by_name: actorName(user), counted_date: now,
      }));
      const created = [];
      for (let i = 0; i < payload.length; i += CHUNK) {
        const res = await mongoEntities.StockTake.bulkCreate(payload.slice(i, i + CHUNK));
        const arr = Array.isArray(res) ? res : (res?.data || []);
        created.push(...arr);
      }
      onDone?.(created);
      setDone({ count: created.length });
      toast({ title: `${t('تم تسجيل')} ${created.length} ${t('سطر جرد من الشيت')}` });
    } catch (e) {
      toast({ title: t('تعذر حفظ الجرد'), description: String(e.message || e), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const close = () => { if (!saving) { reset(); onOpenChange?.(false); } };
  const diffs = rows.filter((r) => r.diff !== 0).length;

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-indigo-600" />
            {t('استيراد جرد فعلي من شيت Excel')}
          </DialogTitle>
          <DialogDescription>
            {t('ارفع شيت (CSV) يحتوي على Code و Locator و Description والرصيد الفعلي Counted لأي عدد من الأصناف مرة واحدة، وسيتم مقارنة الرصيد الفعلي برصيد النظام تلقائياً.')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {!done ? (
            <>
              <div className="rounded-lg border-2 border-dashed border-border hover:border-indigo-400 transition-colors p-6 text-center">
                <input ref={inputRef} type="file" accept=".csv,.txt,.tsv,text/csv" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
                <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <Button variant="outline" onClick={() => inputRef.current?.click()} disabled={saving}>{t('اختر ملف الشيت (CSV)')}</Button>
                {fileName && <p className="text-sm text-muted-foreground mt-2">{fileName}</p>}
              </div>

              {rows.length > 0 && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium">{t('معاينة الجرد')}</span>
                    <Badge variant="secondary">{rows.length} {t('صنف')}</Badge>
                    <Badge variant="secondary">{t('فروقات')}: {diffs}</Badge>
                  </div>
                  <div className="max-h-64 overflow-auto rounded-lg border border-border">
                    <table className="w-full text-xs">
                      <thead className="bg-muted sticky top-0">
                        <tr>
                          <th className="px-2 py-1.5 text-start font-semibold text-muted-foreground">Code</th>
                          <th className="px-2 py-1.5 text-start font-semibold text-muted-foreground">Description</th>
                          <th className="px-2 py-1.5 text-start font-semibold text-muted-foreground">Locator</th>
                          <th className="px-2 py-1.5 text-end font-semibold text-muted-foreground">System</th>
                          <th className="px-2 py-1.5 text-end font-semibold text-muted-foreground">Counted</th>
                          <th className="px-2 py-1.5 text-end font-semibold text-muted-foreground">Diff</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.slice(0, 100).map((r, idx) => (
                          <tr key={idx} className="border-t border-border/60">
                            <td className="px-2 py-1 font-medium">{r.item.code}</td>
                            <td className="px-2 py-1 text-muted-foreground max-w-[200px] truncate">{r.description}</td>
                            <td className="px-2 py-1 text-muted-foreground">{r.locator}</td>
                            <td className="px-2 py-1 text-end tabular-nums">{r.system}</td>
                            <td className="px-2 py-1 text-end font-semibold tabular-nums">{r.counted}</td>
                            <td className={`px-2 py-1 text-end font-semibold tabular-nums ${r.diff > 0 ? 'text-emerald-600' : r.diff < 0 ? 'text-rose-600' : ''}`}>{r.diff}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {rows.length > 100 && <p className="px-2 py-1.5 text-xs text-muted-foreground">... {t('و')} {rows.length - 100} {t('صنف آخر')}</p>}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="py-6 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <div className="text-lg font-semibold">{t('تم تسجيل الجرد')}</div>
              <div className="text-sm text-emerald-600">{done.count} {t('سطر جاهز للاعتماد من الجدول')}</div>
              <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                <AlertCircle className="w-4 h-4" />{t('راجع الفروقات ثم اعتمد الجرد ليتم تسوية الأرصدة')}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          {!done ? (
            <>
              <Button variant="outline" onClick={close} disabled={saving}>{t('إلغاء')}</Button>
              <Button onClick={save} disabled={saving || !rows.length}>
                {saving ? t('جارٍ الحفظ...') : `${t('تسجيل')} ${rows.length || ''} ${t('صنف')}`}
              </Button>
            </>
          ) : (
            <Button onClick={close}>{t('تم')}</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}