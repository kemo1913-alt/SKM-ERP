import { useEffect, useMemo, useState } from 'react';
import { mongoEntities } from '@/lib/mongoEntities';
import { useInventoryData } from '@/hooks/useInventoryData';
import { balanceOf, exportWorkbook } from '@/lib/inventory';
import PageHeader from '@/components/PageHeader';
import ItemPicker from '@/components/ItemPicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { ClipboardCheck, Check, X, Search, Plus, Upload, FileSpreadsheet } from 'lucide-react';
import StockTakeLines from '@/components/StockTakeLines';
import StockTakeImportDialog from '@/components/StockTakeImportDialog';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/lib/AuthContext';
import { isAdmin, actorName } from '@/lib/permissions';
import { useLang } from '@/lib/i18n';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";

const statusLabel = (s, t) => (s === 'approved' ? t('معتمد') : s === 'rejected' ? t('مرفوض') : t('قيد المراجعة'));
const StatusBadge = ({ s, t }) =>
  s === 'approved' ? <Badge className="bg-emerald-600 text-white">{t('معتمد')}</Badge>
  : s === 'rejected' ? <Badge variant="destructive">{t('مرفوض')}</Badge>
  : <Badge variant="secondary">{t('قيد المراجعة')}</Badge>;

export default function StockTake() {
  const { items, balanceMap, issues, receipts, addIssue, addReceipt } = useInventoryData();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sel, setSel] = useState(null);
  const [counted, setCounted] = useState('');
  const [lines, setLines] = useState([]);
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [visible, setVisible] = useState(100);
  const [importOpen, setImportOpen] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const admin = isAdmin(user);
  const { t } = useLang();

  const load = async () => {
    setLoading(true);
    try {
      const list = await mongoEntities.StockTake.list('-created_date', 1000);
      setRecords(list || []);
    } catch (e) {
      toast({ title: 'حدث خطأ', description: String(e.message || e), variant: 'destructive' });
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const systemBal = sel ? balanceOf(sel, balanceMap) : 0;

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return records.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (term && !([r.code, r.description, r.locator, r.warehouse, r.reason, r.notes, r.counted_by_name, r.approved_by_name].some((v) => (v || '').toLowerCase().includes(term)))) return false;
      return true;
    });
  }, [records, search, statusFilter]);

  const pendingCount = useMemo(() => filtered.filter((r) => r.status === 'pending').length, [filtered]);

  const addLine = () => {
    if (!sel) { toast({ title: t('اختر صنفاً'), variant: 'destructive' }); return; }
    const q = Number(counted);
    if (counted === '' || Number.isNaN(q) || q < 0) { toast({ title: t('أدخل الكمية الفعلية'), variant: 'destructive' }); return; }
    setLines((prev) => {
      const idx = prev.findIndex((l) => l.item.id === sel.id);
      if (idx >= 0) { const c = [...prev]; c[idx] = { ...c[idx], counted: String(Number(c[idx].counted || 0) + q) }; return c; }
      return [...prev, { item: sel, counted: String(q) }];
    });
    setSel(null); setCounted('');
  };
  const updateLineCounted = (idx, v) => setLines((prev) => prev.map((l, i) => (i === idx ? { ...l, counted: v } : l)));
  const removeLine = (idx) => setLines((prev) => prev.filter((_, i) => i !== idx));

  const submitAll = async () => {
    if (!lines.length) { toast({ title: t('أضف صنفاً واحداً على الأقل'), variant: 'destructive' }); return; }
    for (const l of lines) {
      const q = Number(l.counted);
      if (l.counted === '' || Number.isNaN(q) || q < 0) { toast({ title: (t('كمية غير صحيحة للصنف') + ' ' + l.item.code), variant: 'destructive' }); return; }
    }
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const created = await mongoEntities.StockTake.bulkCreate(
        lines.map((l) => {
          const sys = balanceOf(l.item, balanceMap);
          const q = Number(l.counted);
          return {
            item_id: l.item.id, code: l.item.code, description: l.item.description, locator: l.item.locator,
            warehouse: l.item.warehouse, subinv: l.item.subinv,
            system_balance: sys, counted_quantity: q, difference: q - sys,
            reason, notes, status: 'pending', counted_by_name: actorName(user), counted_date: now,
          };
        })
      );
      const arr = Array.isArray(created) ? created : (created?.data || []);
      setRecords((prev) => [...arr, ...prev]);
      toast({ title: (t('تم تسجيل') + ' ' + arr.length + ' ' + t('عملية جرد')) });
      setLines([]); setReason(''); setNotes('');
    } catch (e) {
      toast({ title: 'حدث خطأ', description: String(e.message || e), variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const decide = async (rec, status, silent) => {
    try {
      const now = new Date().toISOString();
      const patch = { status, approved_by_name: actorName(user), approved_date: now };
      await mongoEntities.StockTake.update(rec.id, patch);
      let extra = {};
      if (status === 'approved' && !rec.adjustment_done && Number(rec.difference) !== 0) {
        const diff = Number(rec.difference);
        const base = {
          item_id: rec.item_id, code: rec.code, description: rec.description, locator: rec.locator,
          warehouse: rec.warehouse, date: now, party: 'تسوية جرد', notes: `تسوية جرد - ${rec.code}`,
          is_adjustment: true, created_by_name: actorName(user),
        };
        if (diff > 0) {
          const r = await mongoEntities.ReceiptTransaction.create({ ...base, quantity: diff });
          addReceipt(r);
        } else {
          const i = await mongoEntities.IssueTransaction.create({ ...base, order_number: '', quantity: -diff });
          addIssue(i);
        }
        await mongoEntities.StockTake.update(rec.id, { adjustment_done: true });
        extra = { adjustment_done: true };
      }
      setRecords((prev) => prev.map((r) => (r.id === rec.id ? { ...r, ...patch, ...extra } : r)));
      if (!silent) toast({ title: status === 'approved' ? t('تم اعتماد الجرد وتسوية الرصيد تلقائياً') : t('تم رفض الجرد') });
    } catch (e) {
      if (!silent) toast({ title: 'حدث خطأ', description: String(e.message || e), variant: 'destructive' });
    }
  };

  const approveAll = async () => {
    const pending = filtered.filter((r) => r.status === 'pending');
    if (!pending.length) return;
    setBulkBusy(true);
    try {
      for (const r of pending) await decide(r, 'approved', true);
      toast({ title: `${t('تم اعتماد')} ${pending.length} ${t('سطر جرد وتسوية الأرصدة')}` });
    } finally { setBulkBusy(false); }
  };

  const exportXls = () => {
    const list = filtered;
    if (!list.length) return;
    const codes = new Set(list.map((r) => String(r.code || '').trim().toLowerCase()));
    const d = (v) => (v ? new Date(v).toLocaleString('ar') : '-');
    const moves = [
      ...receipts.filter((r) => r.is_adjustment && codes.has(String(r.code || '').trim().toLowerCase()))
        .map((r) => ({ ...r, type: t('استلام'), signed: Number(r.quantity) || 0 })),
      ...issues.filter((r) => r.is_adjustment && codes.has(String(r.code || '').trim().toLowerCase()))
        .map((r) => ({ ...r, type: t('صرف'), signed: -(Number(r.quantity) || 0) })),
    ].sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0));
    const stamp = new Date().toISOString().slice(0, 16).replace('T', '_').replace(':', '-');
    exportWorkbook(`stock_take_${stamp}`, [
      {
        name: 'Stock Take',
        headers: ['Date', 'Code', 'Description', 'Locator', 'Warehouse', 'System', 'Counted', 'Diff', 'Reason', 'Notes', 'By', 'Approved By', 'Status'],
        rows: list.map((r) => [d(r.counted_date), r.code, r.description, r.locator, r.warehouse, r.system_balance, r.counted_quantity, r.difference, r.reason, r.notes, r.counted_by_name, r.approved_by_name, statusLabel(r.status, t)]),
      },
      {
        name: 'Movements',
        headers: ['Date', 'Type', 'Code', 'Description', 'Locator', 'Warehouse', 'Qty', 'Notes', 'By'],
        rows: moves.map((m) => [d(m.date), m.type, m.code, m.description, m.locator, m.warehouse, m.signed, m.notes, m.created_by_name]),
      },
    ]);
    toast({ title: t('تم تصدير شيت الجرد والحركات') });
  };

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title={t('جرد فعلي')}
        subtitle={t('تسجيل الأرصدة الفعلية ومقارنتها برصيد النظام واعتماد الفروقات')}
        action={(
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setImportOpen(true)} className="gap-2">
              <Upload className="w-4 h-4" />{t('استيراد شيت Excel')}
            </Button>
            <Button variant="outline" onClick={exportXls} disabled={!filtered.length} className="gap-2">
              <FileSpreadsheet className="w-4 h-4" />{t('تصدير Excel')}
            </Button>
          </div>
        )}
      />

      <Card className="p-5 rounded-xl border-border shadow-sm">
        <div className="space-y-5">
          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>{t('الصنف (ابحث بالكود أو الوصف)')}</Label>
                <ItemPicker items={items} balanceMap={balanceMap} onSelect={setSel} />
              </div>
              {sel && (
                <div className="rounded-lg border border-border bg-muted p-3 text-sm space-y-1">
                  <div className="flex justify-between"><span className="text-muted-foreground">{t('الكود')}</span><span className="font-medium">{sel.code}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">{t('الوصف')}</span><span className="text-end">{sel.description}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">{t('الموقع')}</span><span className="font-medium">{sel.locator}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">{t('المخزن الفرعي')}</span><span className="font-medium">{sel.subinv}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">{t('المخزن')}</span><span className="font-medium">{sel.warehouse}</span></div>
                  <div className="flex justify-between border-t border-border pt-1 mt-1"><span className="text-muted-foreground">{t('رصيد النظام')}</span><span className="font-bold text-lg">{systemBal}</span></div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>{t('الكمية الفعلية')}</Label>
                  <Input type="number" value={counted} onChange={(e) => setCounted(e.target.value)} placeholder="0" />
                </div>
                <div className="flex items-end">
                  <Button variant="secondary" onClick={addLine} disabled={!sel || counted === '' || Number.isNaN(Number(counted)) || Number(counted) < 0} className="w-full">
                    <Plus className="w-4 h-4 me-2" />{t('أضف للقائمة')}
                  </Button>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>{t('سبب الفرق')}</Label>
                <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t('مثال: تالف / مفقود / خطأ إدخال سابق')} />
              </div>
              <div className="space-y-1.5">
                <Label>{t('ملاحظات')}</Label>
                <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t('ملاحظات اختيارية')} />
              </div>
            </div>
          </div>
          {lines.length > 0 && (
            <div className="space-y-3">
              <StockTakeLines lines={lines} balanceMap={balanceMap} onCountedChange={updateLineCounted} onRemove={removeLine} />
              <Button onClick={submitAll} disabled={saving} className="w-full">
                <ClipboardCheck className="w-4 h-4 me-2" />{saving ? t('جارٍ الحفظ...') : (t('تسجيل الجرد') + ' (' + lines.length + ' ' + t('صنف') + ')')}
              </Button>
            </div>
          )}
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-semibold">{t('سجل الجرد')}</h2>
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('ابحث في سجل الجرد...')} className="pr-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44"><SelectValue placeholder={t('كل الحالات')} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('كل الحالات')}</SelectItem>
            <SelectItem value="pending">{t('قيد المراجعة')}</SelectItem>
            <SelectItem value="approved">{t('معتمد')}</SelectItem>
            <SelectItem value="rejected">{t('مرفوض')}</SelectItem>
          </SelectContent>
        </Select>
        {admin && pendingCount > 0 && (
          <Button variant="secondary" onClick={approveAll} disabled={bulkBusy} className="gap-2">
            <Check className="w-4 h-4" />{bulkBusy ? t('جارٍ الاعتماد...') : `${t('اعتماد الكل')} (${pendingCount})`}
          </Button>
        )}
      </div>

      <Card className="rounded-xl border-border shadow-sm overflow-hidden">
        <Table wrapperClassName="max-h-[55vh]">
          <TableHeader className={TH}>
            <TableRow className="text-center">
              <TableHead className="text-center" >Date</TableHead>
              <TableHead className="w-28 text-center">Code</TableHead>
              <TableHead className="text-center">Description</TableHead>
              <TableHead className="whitespace-nowrap text-center">Locator</TableHead>
              <TableHead className="text-center">Warehouse</TableHead>
              <TableHead className=" text-center">System</TableHead>
              <TableHead className=" text-center">Counted</TableHead>
              <TableHead className=" text-center">Diff</TableHead>
              <TableHead className="text-center">Reason</TableHead>
              <TableHead className="text-center">By</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className=" text-center">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={12} className="text-center text-muted-foreground py-10">{t('جارٍ التحميل...')}</TableCell></TableRow>
            ) : filtered.length === 0 ? (
              <TableRow><TableCell colSpan={12} className="text-center text-muted-foreground py-10">{t('لا توجد عمليات جرد')}</TableCell></TableRow>
            ) : filtered.slice(0, visible).map((r) => (
              <TableRow key={r.id} className="even:bg-muted/60 text-center">
                <TableCell className="text-muted-foreground whitespace-nowrap">{r.counted_date ? new Date(r.counted_date).toLocaleString('ar') : '-'}</TableCell>
                <TableCell className="font-medium">{r.code}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{r.description}</TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap">{r.locator}</TableCell>
                <TableCell className="text-muted-foreground">{r.warehouse}</TableCell>
                <TableCell className=" tabular-nums">{r.system_balance}</TableCell>
                <TableCell className=" font-semibold tabular-nums">{r.counted_quantity}</TableCell>
                <TableCell className={` font-semibold tabular-nums ${r.difference > 0 ? 'text-emerald-600' : r.difference < 0 ? 'text-rose-600' : ''}`}>{r.difference}</TableCell>
                <TableCell className="text-muted-foreground max-w-xs truncate">{r.reason || '-'}</TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap">{r.counted_by_name || '-'}</TableCell>
                <TableCell><StatusBadge s={r.status} t={t} /></TableCell>
                <TableCell className="text-center">
                  {admin && r.status === 'pending' && (
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => decide(r, 'approved')} title={t('اعتماد')}><Check className="w-4 h-4 text-emerald-600" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => decide(r, 'rejected')} title={t('رفض')}><X className="w-4 h-4 text-rose-600" /></Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      {filtered.length > visible && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => setVisible((v) => v + 100)}>{t('عرض المزيد')} ({filtered.length - visible} {t('متبقٍ')})</Button>
        </div>
      )}

      <StockTakeImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        items={items}
        balanceMap={balanceMap}
        user={user}
        onDone={(arr) => setRecords((prev) => [...arr, ...prev])}
      />
    </div>
  );
}