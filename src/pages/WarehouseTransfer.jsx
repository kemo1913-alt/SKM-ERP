import { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useInventoryData } from '@/hooks/useInventoryData';
import { balanceOf, inDateRange } from '@/lib/inventory';
import { printVoucher } from '@/lib/voucherPrint';
import { WAREHOUSES, WAITING_AREA } from '@/lib/warehouses';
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
import { Truck, Ban, Plus, Printer } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/lib/AuthContext';
import { can, isAdmin } from '@/lib/permissions';
import NoPermission from '@/components/NoPermission';
import { useLang } from '@/lib/i18n';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";

export default function WarehouseTransfer() {
  const { items, issues, receipts, transfers, balanceMap, loading, reload, upsertItem, addTransfer, patchTransfer, addIssue, addReceipt, patchIssue, patchReceipt } = useInventoryData();
  const [sel, setSel] = useState(null);
  const [toWarehouse, setToWarehouse] = useState('');
  const [qty, setQty] = useState('');
  const [notes, setNotes] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [saving, setSaving] = useState(false);
  const [lines, setLines] = useState([]);
  const { toast } = useToast();
  const { user } = useAuth();
  const admin = isAdmin(user);
  const { t } = useLang();

  const avail = sel ? balanceOf(sel, balanceMap) : 0;
  const over = sel && Number(qty) > avail;
  const sameWh = sel && toWarehouse && toWarehouse === sel.warehouse;

  const history = useMemo(() => transfers.filter((tr) => tr.transfer_type === 'external' && inDateRange(tr.date, from, to)), [transfers, from, to]);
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
    if (toWarehouse && toWarehouse === sel.warehouse) { toast({ title: t('لا يمكن النقل لنفس المخزن'), variant: 'destructive' }); return; }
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
    if (!toWarehouse) { toast({ title: t('اختر المخزن الوجهة'), variant: 'destructive' }); return; }
    const sameLine = lines.find((l) => l.item.warehouse === toWarehouse);
    if (sameLine) { toast({ title: t('لا يمكن النقل لنفس المخزن'), description: (t('الصنف') + ' ' + sameLine.item.code), variant: 'destructive' }); return; }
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
      let done = 0;
      for (const l of lines) {
        const res = await base44.functions.invoke('warehouseTransfer', {
          action: 'create',
          source_item_id: l.item.id,
          to_warehouse: toWarehouse,
          to_locator: WAITING_AREA,
          quantity: Number(l.qty),
          notes,
        });
        const { transfer, issue, receipt, dest_item } = res.data;
        addTransfer(transfer); addIssue(issue); addReceipt(receipt); upsertItem(dest_item);
        done += 1;
      }
      toast({ title: (t('تم تنفيذ') + ' ' + done + ' ' + t('عملية نقل')) });
      setLines([]); setToWarehouse(''); setNotes('');
    } catch (e) {
      const msg = e?.response?.data?.error || e?.message || String(e);
      toast({ title: t('حدث خطأ'), description: String(msg), variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const cancel = async (tr) => {
    if (!confirm(t('إلغاء واستعادة') + '?')) return;
    try {
      const res = await base44.functions.invoke('warehouseTransfer', { action: 'cancel', transfer_id: tr.id });
      const { transfer, issues: iss, receipts: rec } = res.data;
      patchTransfer(transfer.id, { cancelled: true, cancelled_date: transfer.cancelled_date });
      iss.forEach((i) => patchIssue(i.id, { cancelled: true, cancelled_date: i.cancelled_date }));
      rec.forEach((r) => patchReceipt(r.id, { cancelled: true, cancelled_date: r.cancelled_date }));
      reload();
      toast({ title: t('تم إلغاء النقل — تم استعادة الأرصدة') });
    } catch (e) {
      const msg = e?.response?.data?.error || e?.message || String(e);
      toast({ title: t('تعذر الإلغاء'), description: String(msg), variant: 'destructive' });
    }
  };

  const print = (tr) => printVoucher('warehouse', tr)
    .then(() => toast({ title: t('تم توليد سند النقل (PDF)') }))
    .catch((e) => toast({ title: t('تعذر الطباعة'), description: String(e.message || e), variant: 'destructive' }));

  if (!can(user, 'perm_transfer_external')) return <div className="p-6"><NoPermission message={t('لا تملك صلاحية النقل بين المخازن')} /></div>;

  return (
    <div className="p-6 space-y-5">
      <PageHeader title={t('نقل بين المخازن')} subtitle={t('نقل صنف من مخزن رئيسي إلى مخزن آخر، ويهبط تلقائياً في منطقة Waiting Area')} />
      <Card className="p-5 rounded-xl border-border shadow-sm space-y-5">
        <div className="grid md:grid-cols-2 gap-5">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>{t('الصنف المراد نقله (ابحث بالكود أو الوصف)')}</Label>
              <ItemPicker items={items} balanceMap={balanceMap} onSelect={setSel} />
            </div>
            {sel && (
              <div className="rounded-lg border border-border bg-muted p-3 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">{t('الكود')}</span><span className="font-medium">{sel.code}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">{t('الوصف')}</span><span className="text-end">{sel.description}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">{t('المخزن المصدر')}</span><span className="font-medium">{sel.warehouse}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">{t('الرصيد المتاح')}</span><span className="font-bold text-lg">{avail}</span></div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>{t('الكمية المنقولة')}</Label>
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
                <SelectTrigger><SelectValue placeholder={t('اختر المخزن الوجهة')} /></SelectTrigger>
                <SelectContent>
                  {WAREHOUSES.map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}
                </SelectContent>
              </Select>
              {toWarehouse && (
                <p className="text-xs text-muted-foreground">{t('سيتم إيداع الأصناف في منطقة')} <span className="font-medium">Waiting Area</span> {t('داخل مخزن')} {toWarehouse}.</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>{t('ملاحظات')}</Label>
              <PartySelect value={notes} onChange={setNotes} suggestions={noteSuggestions} placeholder={t('ملاحظات اختيارية')} newHint={t('اكتب نصاً جديداً لإضافة ملاحظة جديدة')} />
            </div>
          </div>
        </div>
        {lines.length > 0 && (
          <div className="space-y-3">
            <MultiItemLines lines={lines} balanceMap={balanceMap} onQtyChange={updateLineQty} onRemove={removeLine} />
            <Button onClick={submitAll} disabled={saving || !toWarehouse} className="w-full">
              <Truck className="w-4 h-4 me-2" />{saving ? t('جارٍ الحفظ...') : (t('تنفيذ النقل بين المخازن') + ' (' + lines.length + ' ' + t('صنف') + ')')}
            </Button>
          </div>
        )}
      </Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{t('سجل النقل بين المخازن')}</h2>
        <DateRangeFilter from={from} to={to} onFromChange={setFrom} onToDateChange={setTo} />
      </div>
      <Card className="rounded-xl border-border shadow-sm overflow-hidden">
        <Table wrapperClassName="max-h-[55vh]">
          <TableHeader className={TH}>
            <TableRow className="text-center">
              <TableHead text-center>Date</TableHead><TableHead className="w-28 text-center">Code</TableHead><TableHead text-center>Description</TableHead>
              <TableHead text-center>From WH</TableHead><TableHead>To WH</TableHead><TableHead>Locator</TableHead>
              <TableHead className="text-center">Qty</TableHead><TableHead>Notes</TableHead>
              <TableHead text-center>By</TableHead>
              <TableHead text-center>Status</TableHead><TableHead className="text-end">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={11} className="text-center text-muted-foreground py-10">{t('جارٍ التحميل...')}</TableCell></TableRow>
            ) : history.length === 0 ? (
              <TableRow><TableCell colSpan={11} className="text-center text-muted-foreground py-10">{t('لا توجد عمليات نقل بين المخازن بعد')}</TableCell></TableRow>
            ) : history.map((tr) => (
              <TableRow key={tr.id} className={tr.cancelled ? 'opacity-50 even:bg-muted/60' : 'even:bg-muted/60'}>
                <TableCell className="text-muted-foreground whitespace-nowrap text-center">{tr.date ? new Date(tr.date).toLocaleString('ar') : '-'}</TableCell>
                <TableCell className="font-medium text-center">{tr.code}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground text-center">{tr.description}</TableCell>
                <TableCell className="text-muted-foreground text-center">{tr.from_warehouse}</TableCell>
                <TableCell className="text-muted-foreground font-medium text-center">{tr.to_warehouse}</TableCell>
                <TableCell className="text-muted-foreground text-center">{tr.to_locator}</TableCell>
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
    </div>
  );
}