import { useMemo, useState } from 'react';
import { mongoEntities } from '@/lib/mongoEntities';
import { useInventoryData } from '@/hooks/useInventoryData';
import { balanceOf, inDateRange } from '@/lib/inventory';
import { printVoucher } from '@/lib/voucherPrint';
import PageHeader from '@/components/PageHeader';
import ItemPicker from '@/components/ItemPicker';
import PartySelect from '@/components/PartySelect';
import DateRangeFilter from '@/components/DateRangeFilter';
import MultiItemLines from '@/components/MultiItemLines';
import BarcodeScannerDialog from '@/components/BarcodeScannerDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ArrowUpFromLine, Search, Ban, Plus, Printer, ScanLine } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/lib/AuthContext';
import { can, isAdmin, actorName } from '@/lib/permissions';
import NoPermission from '@/components/NoPermission';
import { useLang } from '@/lib/i18n';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";

export default function Issue() {
  const { items, issues, receipts, balanceMap, loading, reload, addIssue, patchIssue } = useInventoryData();
  const [sel, setSel] = useState(null);
  const [qty, setQty] = useState('');
  const [party, setParty] = useState('');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [saving, setSaving] = useState(false);
  const [lines, setLines] = useState([]);
  const [scanOpen, setScanOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [date, setDate] = useState(() => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); });
  const { toast } = useToast();
  const { user } = useAuth();
  const canIssue = can(user, 'perm_issue');
  const admin = isAdmin(user);
  const { t, dir } = useLang();
  const [visible, setVisible] = useState(100);

  const avail = sel ? balanceOf(sel, balanceMap) : 0;
  const over = sel && Number(qty) > avail;

  const movements = useMemo(() => {
    const term = search.trim().toLowerCase();
    return issues.filter((i) => {
      if (i.is_transfer) return false;
      if (term && !([i.code, i.description, i.locator, i.warehouse, i.notes, i.project, i.order_number].some((v) => (v || '').toLowerCase().includes(term)) || (i.date || '').toLowerCase().includes(term))) return false;
      if (!inDateRange(i.date, from, to)) return false;
      return true;
    });
  }, [issues, search, from, to]);

  const partySuggestions = useMemo(() => {
    const map = {};
    issues.filter((i) => !i.cancelled && !i.is_transfer && i.project).forEach((i) => {
      map[i.party] = (map[i.party] || 0) + 1;
    });
    return Object.entries(map).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  }, [issues]);

  const noteSuggestions = useMemo(() => {
    const map = {};
    issues.filter((i) => !i.cancelled && !i.is_transfer && i.notes).forEach((i) => {
      const n = String(i.notes).trim();
      if (!n) return;
      map[n] = (map[n] || 0) + 1;
    });
    return Object.entries(map).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  }, [issues]);

  const nextOrderNumber = useMemo(() => {
    const nums = issues.filter((i) => !i.is_transfer).map((i) => String(i.order_number || '').match(/(\d+)\s*$/)).filter(Boolean).map((m) => Number(m[1]));
    const n = (nums.length ? Math.max(...nums) : 0) + 1;
    return `ORD-${String(n).padStart(5, '0')}`;
  }, [issues]);

  const addLine = () => {
    if (!sel) { toast({ title: t('اختر صنفاً'), variant: 'destructive' }); return; }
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
    setConfirmOpen(true);
  };

  const doSave = async () => {
    setConfirmOpen(false);
    setSaving(true);
    try {
      const created = await mongoEntities.IssueTransaction.bulkCreate(
        lines.map((l) => ({
          item_id: l.item.id, code: l.item.code, description: l.item.description, locator: l.item.locator,
          warehouse: l.item.warehouse, quantity: Number(l.qty), date: new Date(date).toISOString(),
          party, order_number: nextOrderNumber, notes, is_transfer: false,
          created_by_name: actorName(user),
        }))
      );
      const arr = Array.isArray(created) ? created : (created?.data || []);
      arr.forEach(addIssue);
      toast({ title: (t('تم تسجيل') + ' ' + arr.length + ' ' + t('عملية صرف')) });
      setLines([]); setNotes('');
    } catch (e) {
      toast({ title: t('حدث خطأ'), description: String(e.message || e), variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const cancel = async (mv) => {
    if (!confirm(t('إلغاء واستعادة') + '?')) return;
    await mongoEntities.IssueTransaction.update(mv.id, { cancelled: true, cancelled_date: new Date().toISOString() });
    patchIssue(mv.id, { cancelled: true, cancelled_date: new Date().toISOString() });
    reload();
    toast({ title: t('تم إلغاء الصرف — تم استعادة الرصيد') });
  };

  const print = (mv) => {
    const ref = (mv.order_number || '').trim();
    const day = mv.date ? mv.date.slice(0, 10) : '';
    let group = [mv];
    if (ref) {
      group = issues.filter((i) => !i.is_transfer && !i.cancelled && (i.order_number || '').trim() === ref && (i.date ? i.date.slice(0, 10) : '') === day);
    }
    const lines = group.map((g) => [g.code, g.description, g.locator, g.warehouse, g.quantity]);
    return printVoucher('issue', { ...mv, code: group.length > 1 ? ref : mv.code }, { lines })
      .then(() => toast({ title: t('تم توليد سند الصرف (PDF)') + (group.length > 1 ? ` (${group.length} ${t('صنف')})` : '') }))
      .catch((e) => toast({ title: t('تعذر الطباعة'), description: String(e.message || e), variant: 'destructive' }));
  };

  return (
    <div className="p-6 space-y-5">
      <PageHeader title={t('صرف')} subtitle={t('تسجيل عمليات صرف المخزون')} />

      {canIssue ? (
      <Card className="p-5 rounded-xl border-border shadow-sm">
        <div className="space-y-5">
          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label>{t('الصنف (ابحث بالكود أو الوصف)')}</Label>
                  <Button variant="outline" size="sm" onClick={() => setScanOpen(true)}>
                    <ScanLine className="w-4 h-4 me-1" />{t('مسح باركود')}
                  </Button>
                </div>
                <ItemPicker items={items} balanceMap={balanceMap} onSelect={setSel} />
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
                  <Label>{t('الكمية المصروفة')}</Label>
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
                <Label>{t('تاريخ الحركة')}</Label>
                <Input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>{t('رقم الطلب (تلقائي)')}</Label>
                <Input value={nextOrderNumber} readOnly className="bg-muted font-medium cursor-not-allowed" />
              </div>
              <div className="space-y-1.5">
                <Label>{t('الجهة (صرف إلى)')}</Label>
                <PartySelect value={party} onChange={setParty} suggestions={partySuggestions} />
              </div>
              <div className="space-y-1.5">
                <Label>{t('اسم الطالب/القسم')}</Label>
                <PartySelect value={notes} onChange={setNotes} suggestions={noteSuggestions} placeholder={t(' اسم الطالب/القسم')} newHint={t('اكتب نصاً جديداً لإضافة ملاحظة جديدة')} />
              </div>
            </div>
          </div>
          {lines.length > 0 && (
            <div className="space-y-3">
              <MultiItemLines lines={lines} balanceMap={balanceMap} onQtyChange={updateLineQty} onRemove={removeLine} />
              <Button onClick={submitAll} disabled={saving} className="w-full">
                <ArrowUpFromLine className="w-4 h-4 me-2" />{saving ? t('جارٍ الحفظ...') : (t('تنفيذ عملية الصرف') + ' (' + lines.length + ' ' + t('صنف') + ')')}
              </Button>
            </div>
          )}
        </div>
      </Card>
      ) : <NoPermission message={t('لا تملك صلاحية الصرف')} />}

      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-semibold">{t('حركات الصرف')}</h2>
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('ابحث في الحركات...')} className="pr-9" />
        </div>
        <DateRangeFilter from={from} to={to} onFromChange={setFrom} onToDateChange={setTo} />
      </div>

      <Card className="rounded-xl border-border shadow-sm overflow-hidden">
        <Table wrapperClassName="max-h-[55vh]">
          <TableHeader className={TH}>
            <TableRow>
            <TableHead className="text-center" >Date</TableHead>
              <TableHead className="w-28 text-center">Code</TableHead>
              <TableHead className="text-center" >Description</TableHead>
              <TableHead className="text-center" >project</TableHead>
              <TableHead className="text-center" >Order No</TableHead>
              <TableHead className="text-center" >Locator</TableHead>
              <TableHead className="text-center" >Warehouse</TableHead>
              <TableHead className="text-center"  >Qty</TableHead>
              <TableHead className="text-center" >Department</TableHead>
              <TableHead className="text-center" >By</TableHead>
              <TableHead className="text-center" >Status</TableHead>
              <TableHead className="text-center"  >Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={12} className="text-center text-muted-foreground py-10">{t('جارٍ التحميل...')}</TableCell></TableRow>
            ) : movements.length === 0 ? (
              <TableRow><TableCell colSpan={12} className="text-center text-muted-foreground py-10">{t('لا توجد حركات صرف')}</TableCell></TableRow>
            ) : movements.slice(0, visible).map((mv) => (
              <TableRow key={mv.id} className={mv.cancelled ? 'opacity-50 even:bg-muted/60' : 'even:bg-muted/60'}>
                <TableCell className="text-muted-foreground whitespace-nowrap">{mv.date ? new Date(mv.date).toLocaleString('ar') : '-'}</TableCell>
                <TableCell className="font-medium">{mv.code}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground text-center">{mv.description}</TableCell>
                <TableCell className="text-muted-foreground text-center whitespace-nowrap">{mv.party || '-'}</TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap">{mv.order_number || '-'}</TableCell>
                <TableCell className="text-muted-foreground text-center whitespace-nowrap">{mv.locator}</TableCell>
                <TableCell className="text-muted-foreground text-center">{mv.warehouse}</TableCell>
                <TableCell className="text-end font-semibold text-rose-600 tabular-nums">{mv.quantity}</TableCell>
                <TableCell className="text-muted-foreground text-center max-w-xs truncate">{mv.notes || '-'}</TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap text-center">{mv.created_by_name || '-'}</TableCell>
                <TableCell>{mv.cancelled ? <Badge variant="destructive">{t('ملغي')}</Badge> : <Badge>{t('ساري')}</Badge>}</TableCell>
                <TableCell className="text-end">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" onClick={() => print(mv)} title={t('طباعة السند')}><Printer className="w-4 h-4" /></Button>
                    {admin && !mv.cancelled && <Button variant="ghost" size="icon" onClick={() => cancel(mv)} title={t('إلغاء واستعادة')}><Ban className="w-4 h-4 text-amber-600" /></Button>}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      {movements.length > visible && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => setVisible((v) => v + 100)}>{t('عرض المزيد')} ({movements.length - visible} {t('متبقٍ')})</Button>
        </div>
      )}

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent dir={dir} className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Ban className="w-5 h-5 text-amber-600" />{t('تأكيد عملية الصرف')}</DialogTitle>
            <DialogDescription>{t('راجع البيانات قبل التنفيذ — لا يمكن التراجع بعد الحفظ إلا بالإلغاء')}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-2 rounded-lg border border-border bg-muted p-3">
              <div><span className="text-muted-foreground">{t('رقم الطلب')}: </span><span className="font-medium">{nextOrderNumber}</span></div>
              <div><span className="text-muted-foreground">{t('الجهة (صرف إلى)')}: </span><span className="font-medium">{party || '-'}</span></div>
              <div><span className="text-muted-foreground">{t('تاريخ الحركة')}: </span><span className="font-medium">{new Date(date).toLocaleString('ar')}</span></div>
              <div><span className="text-muted-foreground">{t('ملاحظات')}: </span><span className="font-medium">{notes || '-'}</span></div>
            </div>
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader className={TH}>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-end">Qty</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lines.map((l) => (
                    <TableRow key={l.item.id}>
                      <TableCell className="font-medium">{l.item.code}</TableCell>
                      <TableCell className="text-muted-foreground">{l.item.description}</TableCell>
                      <TableCell className="text-end font-semibold text-rose-600 tabular-nums">{Number(l.qty)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setConfirmOpen(false)} disabled={saving}>{t('إلغاء')}</Button>
            <Button onClick={doSave} disabled={saving}>
              {saving ? t('جارٍ الحفظ...') : t('تنفيذ الصرف')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <BarcodeScannerDialog open={scanOpen} onOpenChange={setScanOpen} items={items} onDetected={setSel} />
    </div>
  );
}