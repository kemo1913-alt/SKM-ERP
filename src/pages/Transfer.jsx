import { useMemo, useState } from 'react';
import { mongoEntities } from '@/lib/mongoEntities';
import { useInventoryData } from '@/hooks/useInventoryData';
import { balanceOf, inDateRange } from '@/lib/inventory';
import { printVoucher } from '@/lib/voucherPrint';
import { WAREHOUSES, SUBINVS } from '@/lib/warehouses';
import PageHeader from '@/components/PageHeader';
import ItemPicker from '@/components/ItemPicker';
import PartySelect from '@/components/PartySelect';
import DateRangeFilter from '@/components/DateRangeFilter';
import MultiItemLines from '@/components/MultiItemLines';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Replace, Ban, Plus, Printer } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/lib/AuthContext';
import { can, isAdmin, actorName } from '@/lib/permissions';
import NoPermission from '@/components/NoPermission';
import { useLang } from '@/lib/i18n';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";
// SUBINVS imported from warehouses.js

export default function Transfer() {
  const { items, issues, receipts, transfers, balanceMap, loading, reload, upsertItem, addTransfer, patchTransfer, addIssue, addReceipt, patchIssue, patchReceipt } = useInventoryData();
  const [sel, setSel] = useState(null);
  const [toLocator, setToLocator] = useState('');
  const [toSubinv, setToSubinv] = useState('Zone 1');
  const [toWarehouse, setToWarehouse] = useState('SK02');
  const [qty, setQty] = useState('');
  const [notes, setNotes] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [saving, setSaving] = useState(false);
  const [lines, setLines] = useState([]);
  const { toast } = useToast();
  const { user } = useAuth();
  const canTransfer = can(user, 'perm_transfer_internal');
  const admin = isAdmin(user);
  const { t } = useLang();
  const [visible, setVisible] = useState(100);

  const avail = sel ? balanceOf(sel, balanceMap) : 0;
  const over = sel && Number(qty) > avail;

  const internalTransfers = useMemo(() => transfers.filter((tr) => tr.transfer_type !== 'external' && inDateRange(tr.date, from, to)), [transfers, from, to]);
  const noteSuggestions = useMemo(() => {
    const map = {};
    transfers.filter((tr) => !tr.cancelled && tr.notes).forEach((tr) => {
      const n = String(tr.notes).trim();
      if (!n) return;
      map[n] = (map[n] || 0) + 1;
    });
    return Object.entries(map).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  }, [transfers]);
  const addLine = () => {
    if (!sel) { toast({ title: t('اختر صنفاً للتحويل'), variant: 'destructive' }); return; }
    const q = Number(qty);
    if (!q || q <= 0) { toast({ title: t('أدخل كمية صحيحة'), variant: 'destructive' }); return; }
    if (q > avail) { toast({ title: t('رصيد غير كافٍ'), description: (t('المتاح') + ': ' + avail), variant: 'destructive' }); return; }
    setLines((prev) => {
      const idx = prev.findIndex((l) => l.item.id === sel.id);
      if (idx >= 0) { const c = [...prev]; c[idx] = { ...c[idx], qty: String(Number(c[idx].qty || 0) + q) }; return c; }
      return [...prev, { item: sel, qty: String(q) }];
    });
    setSel(null); setQty('');
  };
  const updateLineQty = (idx, v) => setLines((prev) => prev.map((l, i) => (i === idx ? { ...l, qty: v } : l)));
  const removeLine = (idx) => setLines((prev) => prev.filter((_, i) => i !== idx));
  const submitAll = async () => {
    if (!lines.length) { toast({ title: t('أضف صنفاً واحداً على الأقل'), variant: 'destructive' }); return; }
    if (!toWarehouse.trim() || !toLocator.trim() || !toSubinv.trim()) { toast({ title: t('أدخل المخزن الرئيسي والموقع والمخزن الفرعي للوجهة'), variant: 'destructive' }); return; }
    const agg = {};
    lines.forEach((l) => { agg[l.item.id] = (agg[l.item.id] || 0) + (Number(l.qty) || 0); });
    for (const l of lines) {
      const q = Number(l.qty);
      if (!q || q <= 0) { toast({ title: (t('كمية غير صحيحة للصنف') + ' ' + l.item.code), variant: 'destructive' }); return; }
    }
    for (const [id, total] of Object.entries(agg)) {
      const bal = balanceMap[id] ?? 0;
      if (total > bal) {
        const ln = lines.find((l) => l.item.id === id);
        toast({ title: (t('رصيد غير كافٍ للصنف') + ' ' + ln.item.code), description: (total + ' / ' + t('المتاح') + ' ' + bal), variant: 'destructive' });
        return;
      }
    }
    setSaving(true);
    try {
      const destCache = {};
      const now = new Date().toISOString();
      for (const l of lines) {
        const q = Number(l.qty);
        const key = `${l.item.code}|${toLocator.trim()}|${toSubinv}|${toWarehouse}`;
        let dest = destCache[key] || items.find((i) => i.code === l.item.code && i.locator === toLocator.trim() && i.subinv === toSubinv && i.warehouse === toWarehouse);
        if (!dest) {
          dest = await mongoEntities.Item.create({
            code: l.item.code, description: l.item.description, locator: toLocator.trim(),
            subinv: toSubinv, category: l.item.category, uom: l.item.uom, warehouse: toWarehouse, total: 0,
          });
          destCache[key] = dest;
          upsertItem(dest);
        }
        const tr = await mongoEntities.TransferTransaction.create({
          item_id: l.item.id, dest_item_id: dest.id, code: l.item.code, description: l.item.description,
          from_locator: l.item.locator, to_locator: toLocator.trim(), from_warehouse: l.item.warehouse,
          to_warehouse: toWarehouse, from_subinv: l.item.subinv, to_subinv: toSubinv,
          transfer_type: 'internal', quantity: q, date: now, notes,
          created_by_name: actorName(user),
        });
        const iss = await mongoEntities.IssueTransaction.create({
          item_id: l.item.id, code: l.item.code, description: l.item.description, locator: l.item.locator,
          warehouse: l.item.warehouse, quantity: q, date: now, notes: `تحويل -> ${toLocator.trim()} / ${toSubinv} (${toWarehouse})`,
          created_by_name: actorName(user),
          is_transfer: true, transfer_id: tr.id,
        });
        const rec = await mongoEntities.ReceiptTransaction.create({
          item_id: dest.id, code: l.item.code, description: l.item.description, locator: toLocator.trim(),
          warehouse: toWarehouse, quantity: q, date: now, notes: `تحويل من ${l.item.locator} / ${l.item.subinv} (${l.item.warehouse})`,
          created_by_name: actorName(user),
          is_transfer: true, transfer_id: tr.id,
        });
        addTransfer(tr); addIssue(iss); addReceipt(rec);
      }
      toast({ title: (t('تم تنفيذ') + ' ' + lines.length + ' ' + t('عملية تحويل')) });
      setLines([]); setToLocator(''); setNotes('');
    } catch (e) {
      toast({ title: t('حدث خطأ'), description: String(e.message || e), variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const cancel = async (tr) => {
    if (!confirm(t('إلغاء واستعادة') + '?')) return;
    const now = new Date().toISOString();
    await mongoEntities.TransferTransaction.update(tr.id, { cancelled: true, cancelled_date: now });
    const linkedIssues = issues.filter((i) => i.transfer_id === tr.id);
    const linkedReceipts = receipts.filter((r) => r.transfer_id === tr.id);
    for (const i of linkedIssues) await mongoEntities.IssueTransaction.update(i.id, { cancelled: true, cancelled_date: now });
    for (const r of linkedReceipts) await mongoEntities.ReceiptTransaction.update(r.id, { cancelled: true, cancelled_date: now });
    patchTransfer(tr.id, { cancelled: true, cancelled_date: now });
    linkedIssues.forEach((i) => patchIssue(i.id, { cancelled: true, cancelled_date: now }));
    linkedReceipts.forEach((r) => patchReceipt(r.id, { cancelled: true, cancelled_date: now }));
    reload();
    toast({ title: t('تم إلغاء التحويل — تم استعادة الأرصدة') });
  };

  const print = (tr) => printVoucher('transfer', tr)
    .then(() => toast({ title: t('تم توليد سند التحويل (PDF)') }))
    .catch((e) => toast({ title: t('تعذر الطباعة'), description: String(e.message || e), variant: 'destructive' }));

  return (
    <div className="p-6 space-y-5">
      <PageHeader title={t('تحويل')} subtitle={t('نقل صنف من مخزن فرعي إلى آخر داخل المخزن SK02')} />

      {canTransfer ? (
      <Card className="p-5 rounded-xl border-border shadow-sm">
        <div className="space-y-5">
          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>{t('الصنف المراد تحويله (ابحث بالكود أو الوصف)')}</Label>
                <ItemPicker items={items} balanceMap={balanceMap} onSelect={(it) => { setSel(it); setToWarehouse(it.warehouse || 'SK02'); }} />
              </div>
              {sel && (
                <div className="rounded-lg border border-border bg-muted p-3 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">{t('الكود')}</span><span className="font-medium">{sel.code}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">{t('الوصف')}</span><span className="text-end">{sel.description}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">{t('الرصيد المتاح')}</span><span className="font-bold text-lg">{avail}</span></div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>{t('الكمية المحوّلة')}</Label>
                  <Input type="number" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="0" />
                  {over && <p className="text-sm text-rose-600">{t('تتجاوز المتاح')} ({avail})</p>}
                </div>
                <div className="flex items-end">
                  <Button variant="secondary" onClick={addLine} disabled={!sel || over || !qty || Number(qty) <= 0} className="w-full">
                    <Plus className="w-4 h-4 me-2" />{t('أضف للقائمة')}
                  </Button>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>{t('المخزن الرئيسي الوجهة')}</Label>
                <Select value={toWarehouse} onValueChange={setToWarehouse}>
                  <SelectTrigger><SelectValue placeholder={t('المخزن الرئيسي')} /></SelectTrigger>
                  <SelectContent>
                    {WAREHOUSES.map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>{t('الموقع الوجهة')}</Label>
                <Input value={toLocator} onChange={(e) => setToLocator(e.target.value)} placeholder={t('مثال: A08-R01-C02-08.02.01')} />
              </div>
              <div className="space-y-1.5">
                <Label>{t('المخزن الفرعي الوجهة')}</Label>
                <Select value={toSubinv} onValueChange={setToSubinv}>
                  <SelectTrigger><SelectValue placeholder={t('المخزن الفرعي')} /></SelectTrigger>
                  <SelectContent>
                    {SUBINVS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>{t('ملاحظات')}</Label>
                <PartySelect value={notes} onChange={setNotes} suggestions={noteSuggestions} placeholder={t('ملاحظات')} newHint={t('اكتب نصاً جديداً لإضافة ملاحظة جديدة')} />
              </div>
            </div>
          </div>
          {lines.length > 0 && (
            <div className="space-y-3">
              <MultiItemLines lines={lines} balanceMap={balanceMap} onQtyChange={updateLineQty} onRemove={removeLine} />
              <Button onClick={submitAll} disabled={saving} className="w-full">
                <Replace className="w-4 h-4 me-2" />{saving ? t('جارٍ الحفظ...') : (t('تنفيذ التحويل') + ' (' + lines.length + ' ' + t('صنف') + ')')}
              </Button>
            </div>
          )}
        </div>
      </Card>
      ) : <NoPermission message={t('لا تملك صلاحية النقل داخل المخزن')} />}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{t('سجل التحويلات')}</h2>
        <DateRangeFilter from={from} to={to} onFromChange={setFrom} onToDateChange={setTo} />
      </div>
      <Card className="rounded-xl border-border shadow-sm overflow-hidden">
        <Table wrapperClassName="max-h-[55vh]">
          <TableHeader className={TH}>
            <TableRow>
              <TableHead className="text-center">Date</TableHead>
              <TableHead className="w-28 text-center">Code</TableHead>
              <TableHead className="text-center">Description</TableHead>
              <TableHead className="text-center">From</TableHead>
              <TableHead className="text-center">To</TableHead>
              <TableHead className="text-center">Qty</TableHead>
              <TableHead className="text-center">Notes</TableHead>
              <TableHead className="text-center">By</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-center">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={10} className="text-center text-muted-foreground py-10">{t('جارٍ التحميل...')}</TableCell></TableRow>
            ) : internalTransfers.length === 0 ? (
              <TableRow><TableCell colSpan={10} className="text-center text-muted-foreground py-10">{t('لا توجد تحويلات بعد')}</TableCell></TableRow>
            ) : internalTransfers.slice(0, visible).map((tr) => (
              <TableRow key={tr.id} className={tr.cancelled ? 'opacity-50 even:bg-muted/60' : 'even:bg-muted/60'}>
                <TableCell className="text-muted-foreground text-center whitespace-nowrap">{tr.date ? new Date(tr.date).toLocaleString('ar') : '-'}</TableCell>
                <TableCell className="font-medium text-center">{tr.code}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground text-center">{tr.description}</TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap text-center">{tr.from_locator} / {tr.from_subinv || tr.from_warehouse}</TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap text-center">{tr.to_locator} / {tr.to_subinv || tr.to_warehouse}</TableCell>
                <TableCell className="text-end font-semibold tabular-nums text-center">{tr.quantity}</TableCell>
                <TableCell className="text-muted-foreground max-w-xs truncate text-center">{tr.notes || '-'}</TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap text-center">{tr.created_by_name || '-'}</TableCell>
                <TableCell>{tr.cancelled ? <Badge variant="destructive">{t('ملغي')}</Badge> : <Badge>{t('ساري')}</Badge>}</TableCell>
                <TableCell className="text-end">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" onClick={() => print(tr)} title={t('طباعة السند')}><Printer className="w-4 h-4" /></Button>
                    {admin && !tr.cancelled && <Button variant="ghost" size="icon" onClick={() => cancel(tr)} title={t('إلغاء واستعادة')}><Ban className="w-4 h-4 text-amber-600" /></Button>}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      {internalTransfers.length > visible && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => setVisible((v) => v + 100)}>{t('عرض المزيد')} ({internalTransfers.length - visible} {t('متبقٍ')})</Button>
        </div>
      )}
    </div>
  );
}