# الكود المصدري الكامل — الجزء 2/3 (الصفحات)

يحتوي هذا الجزء على صفحات التطبيق. الإعدادات والمكتبات والمكوّنات في `src/SOURCE_CODE_1.md`، وصفحات المصادقة والكيانات والدالة الخلفية في `src/SOURCE_CODE_3.md`.

---

## src/pages/Items.jsx
```jsx
import { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useInventoryData } from '@/hooks/useInventoryData';
import { buildBalanceMap, balanceOf, exportToExcel } from '@/lib/inventory';
import { WAREHOUSES, SUBINVS } from '@/lib/warehouses';
import PageHeader from '@/components/PageHeader';
import ItemFormDialog from '@/components/ItemFormDialog';
import ImportItemsDialog from '@/components/ImportItemsDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Plus, Pencil, Trash2, Search, Upload, Download } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/lib/AuthContext';
import { isAdmin, can } from '@/lib/permissions';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";

export default function Items() {
  const { items, issues, receipts, itemsLoading, movementsLoading, reload, upsertItem, removeItem } = useInventoryData();
  const [q, setQ] = useState('');
  const [sub, setSub] = useState('all');
  const [wh, setWh] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [selected, setSelected] = useState(new Set());
  const [visible, setVisible] = useState(100);
  const { toast } = useToast();
  const { user } = useAuth();
  const admin = isAdmin(user);
  const canExport = can(user, 'perm_export');

  const balanceMap = useMemo(() => buildBalanceMap(items, issues, receipts), [items, issues, receipts]);
  const subinvs = useMemo(() => [...new Set([...SUBINVS, ...items.map((i) => i.subinv).filter(Boolean)])], [items]);
  const warehouses = useMemo(() => [...new Set([...WAREHOUSES, ...items.map((i) => i.warehouse).filter(Boolean)])], [items]);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return items.filter(
      (i) =>
        (wh === 'all' || i.warehouse === wh) &&
        (sub === 'all' || i.subinv === sub) &&
        (!t || [i.code, i.description, i.locator, i.subinv, i.category].some((v) => (v || '').toLowerCase().includes(t)))
    );
  }, [items, q, sub, wh]);

  const add = () => { setEditItem(null); setDialogOpen(true); };
  const edit = (it) => { setEditItem(it); setDialogOpen(true); };
  const remove = async (it) => {
    if (!confirm(`حذف الصنف ${it.code}؟ لا يمكن التراجع عن هذا الإجراء.`)) return;
    try {
      await base44.entities.Item.delete(it.id);
    } catch (e) {
      if (!/not found/i.test(String(e.message || e))) {
        toast({ title: 'حدث خطأ', description: String(e.message || e), variant: 'destructive' });
        return;
      }
    }
    removeItem(it.id);
    toast({ title: 'تم حذف الصنف' });
  };

  const filteredIds = filtered.map((i) => i.id);
  const allSelected = filteredIds.length > 0 && filteredIds.every((id) => selected.has(id));
  const toggle = (id) => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => setSelected((s) => { const n = new Set(s); if (allSelected) filteredIds.forEach((id) => n.delete(id)); else filteredIds.forEach((id) => n.add(id)); return n; });
  const deleteSelected = async () => {
    const ids = [...selected];
    if (!ids.length) return;
    if (!confirm(`حذف ${ids.length} صنف؟ لا يمكن التراجع.`)) return;
    for (const id of ids) {
      try { await base44.entities.Item.delete(id); }
      catch (e) { if (!/not found/i.test(String(e.message || e))) { toast({ title: 'حدث خطأ', description: String(e.message || e), variant: 'destructive' }); } }
      removeItem(id);
    }
    setSelected(new Set());
    toast({ title: `تم حذف ${ids.length} صنف` });
  };

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title="الأصناف"
        subtitle={`${items.length} صنف`}
        action={
          <div className="flex flex-wrap gap-2">
            {admin && selected.size > 0 && <Button variant="destructive" onClick={deleteSelected}><Trash2 className="w-4 h-4 me-2" />حذف المحدد ({selected.size})</Button>}
            {admin && <Button variant="outline" onClick={() => setImportOpen(true)}><Upload className="w-4 h-4 me-2" />استيراد CSV</Button>}
            {canExport && <Button variant="outline" onClick={() => exportToExcel('items', ['Code','Description','Locator','Subinv','Category','UOM','Warehouse','Balance'], filtered.map((it) => [it.code, it.description, it.locator, it.subinv, it.category, it.uom, it.warehouse, balanceOf(it, balanceMap)]))}><Download className="w-4 h-4 me-2" />تصدير Excel</Button>}
            {admin && <Button onClick={add}><Plus className="w-4 h-4 me-2" />إضافة صنف</Button>}
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث بالكود أو الوصف أو الموقع..." className="pr-9" />
        </div>
        <Select value={wh} onValueChange={setWh}>
          <SelectTrigger className="w-48"><SelectValue placeholder="كل المخازن" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">كل المخازن</SelectItem>
            {warehouses.map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={sub} onValueChange={setSub}>
          <SelectTrigger className="w-48"><SelectValue placeholder="كل المخازن الفرعية" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">كل المخازن الفرعية</SelectItem>
            {subinvs.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card className="rounded-xl border-border shadow-sm overflow-hidden">
        <Table wrapperClassName="max-h-[calc(100vh-240px)]">
          <TableHeader className={TH}>
            <TableRow>
              {admin && <TableHead className="w-10"><Checkbox checked={allSelected} onCheckedChange={toggleAll} aria-label="تحديد الكل" /></TableHead>}
              <TableHead className="w-28">Code</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Locator</TableHead>
              <TableHead>Subinv</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="w-20">UOM</TableHead>
              <TableHead>Warehouse</TableHead>
              <TableHead className="text-end">Balance</TableHead>
              <TableHead className="w-24 text-end">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {itemsLoading ? (
              <TableRow><TableCell colSpan={admin ? 10 : 9} className="text-center text-muted-foreground py-10">جارٍ التحميل...</TableCell></TableRow>
            ) : filtered.length === 0 ? (
              <TableRow><TableCell colSpan={admin ? 10 : 9} className="text-center text-muted-foreground py-10">لا توجد أصناف</TableCell></TableRow>
            ) : filtered.slice(0, visible).map((it) => (
              <TableRow key={it.id} className="even:bg-muted/60">
                {admin && <TableCell className="w-10"><Checkbox checked={selected.has(it.id)} onCheckedChange={() => toggle(it.id)} aria-label="تحديد" /></TableCell>}
                <TableCell className="font-medium text-foreground">{it.code}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{it.description}</TableCell>
                <TableCell className="text-muted-foreground">{it.locator}</TableCell>
                <TableCell className="text-muted-foreground">{it.subinv}</TableCell>
                <TableCell className="text-muted-foreground">{it.category}</TableCell>
                <TableCell className="text-muted-foreground">{it.uom}</TableCell>
                <TableCell className="text-muted-foreground">{it.warehouse}</TableCell>
                <TableCell className="text-end font-semibold tabular-nums text-foreground">{movementsLoading ? '—' : balanceOf(it, balanceMap)}</TableCell>
                <TableCell className="text-end">
                  <div className="flex justify-end gap-1">
                    {admin && <Button variant="ghost" size="icon" onClick={() => edit(it)}><Pencil className="w-4 h-4" /></Button>}
                    {admin && <Button variant="ghost" size="icon" onClick={() => remove(it)}><Trash2 className="w-4 h-4 text-red-500" /></Button>}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      {filtered.length > visible && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => setVisible((v) => v + 100)}>عرض المزيد ({filtered.length - visible} متبقٍ)</Button>
        </div>
      )}

      <ItemFormDialog open={dialogOpen} onOpenChange={setDialogOpen} item={editItem} onSaved={upsertItem} />
      <ImportItemsDialog open={importOpen} onOpenChange={setImportOpen} onDone={reload} />
    </div>
  );
}
```

## src/pages/Balances.jsx
```jsx
import { useMemo, useState } from 'react';
import { useInventoryData } from '@/hooks/useInventoryData';
import { buildBalanceMap, flowMaps, exportToExcel, exportWorkbook } from '@/lib/inventory';
import { WAREHOUSES, SUBINVS } from '@/lib/warehouses';
import { useAuth } from '@/lib/AuthContext';
import { can } from '@/lib/permissions';
import PageHeader from '@/components/PageHeader';
import BalanceCharts from '@/components/BalanceCharts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Search, FileSpreadsheet, Package } from 'lucide-react';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";

export default function Balances() {
  const { items, issues, receipts, itemsLoading, movementsLoading } = useInventoryData();
  const [q, setQ] = useState('');
  const [sub, setSub] = useState('all');
  const [wh, setWh] = useState('all');
  const [visible, setVisible] = useState(100);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const { user } = useAuth();
  const canExport = can(user, 'perm_export');

  const balanceMap = useMemo(() => buildBalanceMap(items, issues, receipts), [items, issues, receipts]);
  const { inMap, outMap } = useMemo(() => flowMaps(issues, receipts), [issues, receipts]);
  const subinvs = useMemo(() => [...new Set([...SUBINVS, ...items.map((i) => i.subinv).filter(Boolean)])], [items]);
  const warehouses = useMemo(() => [...new Set([...WAREHOUSES, ...items.map((i) => i.warehouse).filter(Boolean)])], [items]);

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return items
      .filter((i) => (wh === 'all' || i.warehouse === wh) && (sub === 'all' || i.subinv === sub) && (!t || [i.code, i.description, i.locator].some((v) => (v || '').toLowerCase().includes(t))))
      .map((i) => {
        const opening = Number(i.total) || 0;
        const inn = inMap[i.id] || 0;
        const out = outMap[i.id] || 0;
        return { ...i, opening, inn, out, balance: opening + inn - out };
      });
  }, [items, q, sub, wh, inMap, outMap]);

  const totals = useMemo(() => ({ items: rows.length }), [rows]);

  const exportXls = () => {
    exportToExcel('Balances', ['Code', 'Description', 'Locator', 'Subinv', 'Warehouse', 'UOM', 'Balance'],
      rows.map((r) => [r.code, r.description, r.locator, r.subinv, r.warehouse, r.uom, r.balance]));
  };

  const exportReport = () => {
    const fromTs = from ? new Date(from + 'T00:00:00').getTime() : -Infinity;
    const toTs = to ? new Date(to + 'T23:59:59').getTime() : Infinity;
    const inRange = (d) => { if (!d) return false; const t = new Date(d).getTime(); return t >= fromTs && t <= toTs; };
    const issRows = issues.filter((m) => !m.is_transfer && inRange(m.date)).map((m) => [m.date ? new Date(m.date).toLocaleString('ar') : '-', m.code, m.description, m.party || '-', m.order_number || '-', m.locator, m.warehouse, m.quantity, m.notes || '-', m.created_by_name || '-', m.cancelled ? 'ملغي' : 'ساري']);
    const recRows = receipts.filter((m) => !m.is_transfer && inRange(m.date)).map((m) => [m.date ? new Date(m.date).toLocaleString('ar') : '-', m.code, m.description, m.party || '-', m.invoice_number || '-', m.locator, m.warehouse, m.quantity, m.notes || '-', m.created_by_name || '-', m.cancelled ? 'ملغي' : 'ساري']);
    exportWorkbook('MovementsReport', [
      { name: 'Issues', headers: ['Date', 'Code', 'Description', 'Party', 'Order No', 'Locator', 'Warehouse', 'Qty', 'Notes', 'By', 'Status'], rows: issRows },
      { name: 'Receipts', headers: ['Date', 'Code', 'Description', 'Party', 'Invoice No', 'Locator', 'Warehouse', 'Qty', 'Notes', 'By', 'Status'], rows: recRows },
    ]);
  };

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="الأرصدة" subtitle={`${rows.length} صنف`} action={canExport ? <Button onClick={exportXls}><FileSpreadsheet className="w-4 h-4 me-2" />تصدير Excel</Button> : null} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={Package} label="عدد الأصناف" value={totals.items} tone="indigo" />
      </div>

      {!movementsLoading && <BalanceCharts items={items} issues={issues} balanceMap={balanceMap} />}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث بالكود أو الوصف أو الموقع..." className="pr-9" />
        </div>
        <Select value={wh} onValueChange={setWh}>
          <SelectTrigger className="w-48"><SelectValue placeholder="كل المخازن" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">كل المخازن</SelectItem>
            {warehouses.map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={sub} onValueChange={setSub}>
          <SelectTrigger className="w-48"><SelectValue placeholder="كل المخازن الفرعية" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">كل المخازن الفرعية</SelectItem>
            {subinvs.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm font-medium">تقرير الحركات الشامل (صرف واستلام):</span>
        <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-44" aria-label="من تاريخ" />
        <span className="text-muted-foreground text-sm">إلى</span>
        <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-44" aria-label="إلى تاريخ" />
        {canExport && <Button variant="outline" onClick={exportReport} disabled={movementsLoading}><FileSpreadsheet className="w-4 h-4 me-2" />تصدير التقرير الشامل</Button>}
      </div>

      <Card className="rounded-xl border-border shadow-sm overflow-hidden">
        <Table wrapperClassName="max-h-[calc(100vh-300px)]">
          <TableHeader className={TH}>
            <TableRow>
              <TableHead className="w-28">Code</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Locator</TableHead>
              <TableHead>Subinv</TableHead>
              <TableHead>Warehouse</TableHead>
              <TableHead className="w-16">UOM</TableHead>
              <TableHead className="text-end">Balance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {itemsLoading ? (
              <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-10">جارٍ التحميل...</TableCell></TableRow>
            ) : rows.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-10">لا توجد أصناف</TableCell></TableRow>
            ) : rows.slice(0, visible).map((r) => (
              <TableRow key={r.id} className="even:bg-muted/60">
                <TableCell className="font-medium text-foreground">{r.code}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{r.description}</TableCell>
                <TableCell className="text-muted-foreground">{r.locator}</TableCell>
                <TableCell className="text-muted-foreground">{r.subinv}</TableCell>
                <TableCell className="text-muted-foreground">{r.warehouse}</TableCell>
                <TableCell className="text-muted-foreground">{r.uom}</TableCell>
                <TableCell className="text-end font-semibold tabular-nums text-foreground">{movementsLoading ? '—' : r.balance}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      {rows.length > visible && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => setVisible((v) => v + 100)}>عرض المزيد ({rows.length - visible} متبقٍ)</Button>
        </div>
      )}
    </div>
  );
}

const tones = {
  indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
  rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300',
};

function StatCard({ icon: Icon, label, value, tone }) {
  return (
    <Card className="rounded-xl border-border shadow-sm p-4 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${tones[tone]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="text-sm text-muted-foreground">{label}</div>
        <div className="text-xl font-bold text-foreground tabular-nums">{value}</div>
      </div>
    </Card>
  );
}
```

## src/pages/Issue.jsx
```jsx
import { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useInventoryData } from '@/hooks/useInventoryData';
import { buildBalanceMap, balanceOf, exportToExcel } from '@/lib/inventory';
import PageHeader from '@/components/PageHeader';
import ItemPicker from '@/components/ItemPicker';
import PartySelect from '@/components/PartySelect';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { ArrowUpFromLine, Search, Ban, FileSpreadsheet } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/lib/AuthContext';
import { can, actorName } from '@/lib/permissions';
import NoPermission from '@/components/NoPermission';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";

export default function Issue() {
  const { items, issues, receipts, loading, addIssue, patchIssue } = useInventoryData();
  const balanceMap = useMemo(() => buildBalanceMap(items, issues, receipts), [items, issues, receipts]);
  const [sel, setSel] = useState(null);
  const [qty, setQty] = useState('');
  const [party, setParty] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [date, setDate] = useState(() => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); });
  const { toast } = useToast();
  const { user } = useAuth();
  const canIssue = can(user, 'perm_issue');
  const canExport = can(user, 'perm_export');
  const [visible, setVisible] = useState(100);

  const avail = sel ? balanceOf(sel, balanceMap) : 0;
  const over = sel && Number(qty) > avail;

  const movements = useMemo(() => {
    const list = issues.filter((i) => !i.is_transfer);
    const t = search.trim().toLowerCase();
    if (!t) return list;
    return list.filter((i) =>
      [i.code, i.description, i.locator, i.warehouse, i.notes, i.party, i.order_number].some((v) => (v || '').toLowerCase().includes(t)) ||
      (i.date || '').toLowerCase().includes(t)
    );
  }, [issues, search]);

  const partySuggestions = useMemo(() => {
    const map = {};
    issues.filter((i) => !i.cancelled && !i.is_transfer && i.party).forEach((i) => { map[i.party] = (map[i.party] || 0) + 1; });
    return Object.entries(map).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  }, [issues]);

  const exportXls = () => exportToExcel('Issues',
    ['Date', 'Code', 'Description', 'Party', 'Order No', 'Locator', 'Warehouse', 'Qty', 'Notes', 'By', 'Status'],
    movements.map((mv) => [mv.date ? new Date(mv.date).toLocaleString('ar') : '-', mv.code, mv.description, mv.party || '-', mv.order_number || '-', mv.locator, mv.warehouse, mv.quantity, mv.notes || '-', mv.created_by_name || '-', mv.cancelled ? 'ملغي' : 'ساري']));

  const submit = async () => {
    if (!sel) { toast({ title: 'اختر صنفاً', variant: 'destructive' }); return; }
    const q = Number(qty);
    if (!q || q <= 0) { toast({ title: 'أدخل كمية صحيحة', variant: 'destructive' }); return; }
    if (q > avail) { toast({ title: 'رصيد غير كافٍ', description: `المتاح: ${avail}`, variant: 'destructive' }); return; }
    setSaving(true);
    try {
      const created = await base44.entities.IssueTransaction.create({
        item_id: sel.id, code: sel.code, description: sel.description, locator: sel.locator,
        warehouse: sel.warehouse, quantity: q, date: new Date(date).toISOString(),
        party, order_number: orderNumber, notes, is_transfer: false, created_by_name: actorName(user),
      });
      addIssue(created);
      toast({ title: 'تم تسجيل الصرف' });
      setSel(null); setQty(''); setOrderNumber(''); setNotes('');
    } catch (e) {
      toast({ title: 'حدث خطأ', description: String(e.message || e), variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const cancel = async (mv) => {
    if (!confirm('إلغاء هذا الصرف واستعادة الرصيد؟')) return;
    await base44.entities.IssueTransaction.update(mv.id, { cancelled: true, cancelled_date: new Date().toISOString() });
    patchIssue(mv.id, { cancelled: true, cancelled_date: new Date().toISOString() });
    toast({ title: 'تم إلغاء الصرف — تم استعادة الرصيد' });
  };

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="صرف" subtitle="تسجيل عمليات صرف المخزون" />
      {canIssue ? (
      <Card className="p-5 rounded-xl border-border shadow-sm">
        <div className="grid md:grid-cols-2 gap-5">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>الصنف (ابحث بالكود أو الوصف)</Label>
              <ItemPicker items={items} balanceMap={balanceMap} onSelect={setSel} />
            </div>
            {sel && (
              <div className="rounded-lg border border-border bg-muted p-3 text-sm space-y-1">
                <div className="flex justify-between"><span className="text-muted-foreground">الكود</span><span className="font-medium">{sel.code}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">الوصف</span><span className="text-end">{sel.description}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">الموقع</span><span className="font-medium">{sel.locator}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">المخزن الفرعي</span><span className="font-medium">{sel.subinv}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">المخزن</span><span className="font-medium">{sel.warehouse}</span></div>
                <div className="flex justify-between border-t border-border pt-1 mt-1"><span className="text-muted-foreground">الرصيد المتاح</span><span className="font-bold text-lg">{avail}</span></div>
              </div>
            )}
          </div>
          <div className="space-y-4">
            <div className="space-y-1.5"><Label>تاريخ الحركة</Label><Input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>الكمية المصروفة</Label><Input type="number" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="0" />{over && <p className="text-sm text-rose-600">تتجاوز المتاح ({avail})</p>}</div>
              <div className="space-y-1.5"><Label>رقم الطلب</Label><Input value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="رقم الطلب" /></div>
            </div>
            <div className="space-y-1.5">
              <Label>الجهة (صرف إلى)</Label>
              <PartySelect value={party} onChange={setParty} suggestions={partySuggestions} />
              <p className="text-xs text-muted-foreground">تُثبَّت الجهة عند كل عملية صرف؛ اختر من الأكثر استخداماً أو اكتب جهة جديدة.</p>
            </div>
            <div className="space-y-1.5"><Label>ملاحظات</Label><Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="ملاحظات اختيارية" /></div>
            <Button onClick={submit} disabled={saving || !sel || over} className="w-full"><ArrowUpFromLine className="w-4 h-4 me-2" />{saving ? 'جارٍ الحفظ...' : 'تسجيل الصرف'}</Button>
          </div>
        </div>
      </Card>
      ) : <NoPermission message="لا تملك صلاحية الصرف" />}

      <div className="flex items-center gap-3">
        <h2 className="text-lg font-semibold">حركات الصرف</h2>
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ابحث في الحركات..." className="pr-9" />
        </div>
        {canExport && <Button variant="outline" onClick={exportXls}><FileSpreadsheet className="w-4 h-4 me-2" />تصدير Excel</Button>}
      </div>

      <Card className="rounded-xl border-border shadow-sm overflow-hidden">
        <Table wrapperClassName="max-h-[55vh]">
          <TableHeader className={TH}>
            <TableRow>
              <TableHead>Date</TableHead><TableHead className="w-28">Code</TableHead><TableHead>Description</TableHead>
              <TableHead>Party</TableHead><TableHead>Order No</TableHead><TableHead>Locator</TableHead><TableHead>Warehouse</TableHead>
              <TableHead className="text-end">Qty</TableHead><TableHead>Notes</TableHead><TableHead>By</TableHead>
              <TableHead>Status</TableHead><TableHead className="text-end">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={12} className="text-center text-muted-foreground py-10">جارٍ التحميل...</TableCell></TableRow>
            ) : movements.length === 0 ? (
              <TableRow><TableCell colSpan={12} className="text-center text-muted-foreground py-10">لا توجد حركات صرف</TableCell></TableRow>
            ) : movements.slice(0, visible).map((mv) => (
              <TableRow key={mv.id} className={mv.cancelled ? 'opacity-50 even:bg-muted/60' : 'even:bg-muted/60'}>
                <TableCell className="text-muted-foreground whitespace-nowrap">{mv.date ? new Date(mv.date).toLocaleString('ar') : '-'}</TableCell>
                <TableCell className="font-medium">{mv.code}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{mv.description}</TableCell>
                <TableCell className="text-muted-foreground">{mv.party || '-'}</TableCell>
                <TableCell className="text-muted-foreground">{mv.order_number || '-'}</TableCell>
                <TableCell className="text-muted-foreground">{mv.locator}</TableCell>
                <TableCell className="text-muted-foreground">{mv.warehouse}</TableCell>
                <TableCell className="text-end font-semibold text-rose-600 tabular-nums">{mv.quantity}</TableCell>
                <TableCell className="text-muted-foreground max-w-xs truncate">{mv.notes || '-'}</TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap">{mv.created_by_name || '-'}</TableCell>
                <TableCell>{mv.cancelled ? <Badge variant="destructive">ملغي</Badge> : <Badge>ساري</Badge>}</TableCell>
                <TableCell className="text-end">{!mv.cancelled && <Button variant="ghost" size="icon" onClick={() => cancel(mv)} title="إلغاء واستعادة"><Ban className="w-4 h-4 text-amber-600" /></Button>}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      {movements.length > visible && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => setVisible((v) => v + 100)}>عرض المزيد ({movements.length - visible} متبقٍ)</Button>
        </div>
      )}
    </div>
  );
}
```

## src/pages/Receipt.jsx
```jsx
import { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useInventoryData } from '@/hooks/useInventoryData';
import { buildBalanceMap, balanceOf, exportToExcel } from '@/lib/inventory';
import PageHeader from '@/components/PageHeader';
import ItemPicker from '@/components/ItemPicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { ArrowDownToLine, Search, Ban, FileSpreadsheet } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/lib/AuthContext';
import { can, actorName } from '@/lib/permissions';
import NoPermission from '@/components/NoPermission';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";

export default function Receipt() {
  const { items, issues, receipts, loading, addReceipt, patchReceipt } = useInventoryData();
  const balanceMap = useMemo(() => buildBalanceMap(items, issues, receipts), [items, issues, receipts]);
  const [sel, setSel] = useState(null);
  const [qty, setQty] = useState('');
  const [party, setParty] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [date, setDate] = useState(() => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); });
  const { toast } = useToast();
  const { user } = useAuth();
  const canReceipt = can(user, 'perm_receipt');
  const canExport = can(user, 'perm_export');
  const [visible, setVisible] = useState(100);

  const avail = sel ? balanceOf(sel, balanceMap) : 0;

  const movements = useMemo(() => {
    const list = receipts.filter((r) => !r.is_transfer);
    const t = search.trim().toLowerCase();
    if (!t) return list;
    return list.filter((r) =>
      [r.code, r.description, r.locator, r.warehouse, r.notes, r.party, r.invoice_number].some((v) => (v || '').toLowerCase().includes(t)) ||
      (r.date || '').toLowerCase().includes(t)
    );
  }, [receipts, search]);

  const exportXls = () => exportToExcel('Receipts',
    ['Date', 'Code', 'Description', 'Party', 'Invoice No', 'Locator', 'Warehouse', 'Qty', 'Notes', 'By', 'Status'],
    movements.map((mv) => [mv.date ? new Date(mv.date).toLocaleString('ar') : '-', mv.code, mv.description, mv.party || '-', mv.invoice_number || '-', mv.locator, mv.warehouse, mv.quantity, mv.notes || '-', mv.created_by_name || '-', mv.cancelled ? 'ملغي' : 'ساري']));

  const submit = async () => {
    if (!sel) { toast({ title: 'اختر صنفاً', variant: 'destructive' }); return; }
    const q = Number(qty);
    if (!q || q <= 0) { toast({ title: 'أدخل كمية صحيحة', variant: 'destructive' }); return; }
    setSaving(true);
    try {
      const created = await base44.entities.ReceiptTransaction.create({
        item_id: sel.id, code: sel.code, description: sel.description, locator: sel.locator,
        warehouse: sel.warehouse, quantity: q, date: new Date(date).toISOString(),
        party, invoice_number: invoiceNumber, notes, is_transfer: false, created_by_name: actorName(user),
      });
      addReceipt(created);
      toast({ title: 'تم تسجيل الاستلام' });
      setSel(null); setQty(''); setParty(''); setInvoiceNumber(''); setNotes('');
    } catch (e) {
      toast({ title: 'حدث خطأ', description: String(e.message || e), variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const cancel = async (mv) => {
    if (!confirm('إلغاء هذا الاستلام واستعادة الرصيد؟')) return;
    await base44.entities.ReceiptTransaction.update(mv.id, { cancelled: true, cancelled_date: new Date().toISOString() });
    patchReceipt(mv.id, { cancelled: true, cancelled_date: new Date().toISOString() });
    toast({ title: 'تم إلغاء الاستلام — تم استعادة الرصيد' });
  };

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="استلام" subtitle="تسجيل عمليات استلام المخزون" />
      {canReceipt ? (
      <Card className="p-5 rounded-xl border-border shadow-sm">
        <div className="grid md:grid-cols-2 gap-5">
          <div className="space-y-4">
            <div className="space-y-1.5"><Label>الصنف (ابحث بالكود أو الوصف)</Label><ItemPicker items={items} balanceMap={balanceMap} onSelect={setSel} /></div>
            {sel && (
              <div className="rounded-lg border border-border bg-muted p-3 text-sm space-y-1">
                <div className="flex justify-between"><span className="text-muted-foreground">الكود</span><span className="font-medium">{sel.code}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">الوصف</span><span className="text-end">{sel.description}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">الموقع</span><span className="font-medium">{sel.locator}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">المخزن الفرعي</span><span className="font-medium">{sel.subinv}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">المخزن</span><span className="font-medium">{sel.warehouse}</span></div>
                <div className="flex justify-between border-t border-border pt-1 mt-1"><span className="text-muted-foreground">الرصيد الحالي</span><span className="font-bold text-lg">{avail}</span></div>
              </div>
            )}
          </div>
          <div className="space-y-4">
            <div className="space-y-1.5"><Label>تاريخ الحركة</Label><Input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>الكمية المستلمة</Label><Input type="number" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="0" /></div>
              <div className="space-y-1.5"><Label>رقم الفاتورة</Label><Input value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} placeholder="رقم الفاتورة" /></div>
            </div>
            <div className="space-y-1.5"><Label>الجهة (استلام من)</Label><Input value={party} onChange={(e) => setParty(e.target.value)} placeholder="الجهة المورّدة" /></div>
            <div className="space-y-1.5"><Label>ملاحظات</Label><Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="ملاحظات اختيارية" /></div>
            <Button onClick={submit} disabled={saving || !sel} className="w-full"><ArrowDownToLine className="w-4 h-4 me-2" />{saving ? 'جارٍ الحفظ...' : 'تسجيل الاستلام'}</Button>
          </div>
        </div>
      </Card>
      ) : <NoPermission message="لا تملك صلاحية الاستلام" />}

      <div className="flex items-center gap-3">
        <h2 className="text-lg font-semibold">حركات الاستلام</h2>
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ابحث في الحركات..." className="pr-9" />
        </div>
        {canExport && <Button variant="outline" onClick={exportXls}><FileSpreadsheet className="w-4 h-4 me-2" />تصدير Excel</Button>}
      </div>

      <Card className="rounded-xl border-border shadow-sm overflow-hidden">
        <Table wrapperClassName="max-h-[55vh]">
          <TableHeader className={TH}>
            <TableRow>
              <TableHead>Date</TableHead><TableHead className="w-28">Code</TableHead><TableHead>Description</TableHead>
              <TableHead>Party</TableHead><TableHead>Invoice No</TableHead><TableHead>Locator</TableHead><TableHead>Warehouse</TableHead>
              <TableHead className="text-end">Qty</TableHead><TableHead>Notes</TableHead><TableHead>By</TableHead>
              <TableHead>Status</TableHead><TableHead className="text-end">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={12} className="text-center text-muted-foreground py-10">جارٍ التحميل...</TableCell></TableRow>
            ) : movements.length === 0 ? (
              <TableRow><TableCell colSpan={12} className="text-center text-muted-foreground py-10">لا توجد حركات استلام</TableCell></TableRow>
            ) : movements.slice(0, visible).map((mv) => (
              <TableRow key={mv.id} className={mv.cancelled ? 'opacity-50 even:bg-muted/60' : 'even:bg-muted/60'}>
                <TableCell className="text-muted-foreground whitespace-nowrap">{mv.date ? new Date(mv.date).toLocaleString('ar') : '-'}</TableCell>
                <TableCell className="font-medium">{mv.code}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{mv.description}</TableCell>
                <TableCell className="text-muted-foreground">{mv.party || '-'}</TableCell>
                <TableCell className="text-muted-foreground">{mv.invoice_number || '-'}</TableCell>
                <TableCell className="text-muted-foreground">{mv.locator}</TableCell>
                <TableCell className="text-muted-foreground">{mv.warehouse}</TableCell>
                <TableCell className="text-end font-semibold text-emerald-600 tabular-nums">{mv.quantity}</TableCell>
                <TableCell className="text-muted-foreground max-w-xs truncate">{mv.notes || '-'}</TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap">{mv.created_by_name || '-'}</TableCell>
                <TableCell>{mv.cancelled ? <Badge variant="destructive">ملغي</Badge> : <Badge>ساري</Badge>}</TableCell>
                <TableCell className="text-end">{!mv.cancelled && <Button variant="ghost" size="icon" onClick={() => cancel(mv)} title="إلغاء واستعادة"><Ban className="w-4 h-4 text-amber-600" /></Button>}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      {movements.length > visible && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => setVisible((v) => v + 100)}>عرض المزيد ({movements.length - visible} متبقٍ)</Button>
        </div>
      )}
    </div>
  );
}
```

## src/pages/Transfer.jsx
```jsx
import { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useInventoryData } from '@/hooks/useInventoryData';
import { buildBalanceMap, balanceOf, exportToExcel } from '@/lib/inventory';
import { WAREHOUSES, SUBINVS } from '@/lib/warehouses';
import PageHeader from '@/components/PageHeader';
import ItemPicker from '@/components/ItemPicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Replace, Ban, FileSpreadsheet } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/lib/AuthContext';
import { can, actorName } from '@/lib/permissions';
import NoPermission from '@/components/NoPermission';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";

export default function Transfer() {
  const { items, issues, receipts, transfers, loading, upsertItem, addTransfer, patchTransfer, addIssue, addReceipt, patchIssue, patchReceipt } = useInventoryData();
  const balanceMap = useMemo(() => buildBalanceMap(items, issues, receipts), [items, issues, receipts]);
  const [sel, setSel] = useState(null);
  const [toLocator, setToLocator] = useState('');
  const [toSubinv, setToSubinv] = useState('Zone 1');
  const [toWarehouse, setToWarehouse] = useState('SK02');
  const [qty, setQty] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const canTransfer = can(user, 'perm_transfer_internal');
  const canExport = can(user, 'perm_export');
  const [visible, setVisible] = useState(100);

  const avail = sel ? balanceOf(sel, balanceMap) : 0;
  const over = sel && Number(qty) > avail;

  const internalTransfers = useMemo(() => transfers.filter((t) => t.transfer_type !== 'external'), [transfers]);
  const exportXls = () => exportToExcel('Transfers',
    ['Date', 'Code', 'Description', 'From', 'To', 'Qty', 'Notes', 'By', 'Status'],
    internalTransfers.map((tr) => [tr.date ? new Date(tr.date).toLocaleString('ar') : '-', tr.code, tr.description, `${tr.from_locator} / ${tr.from_subinv || tr.from_warehouse}`, `${tr.to_locator} / ${tr.to_subinv || tr.to_warehouse}`, tr.quantity, tr.notes || '-', tr.created_by_name || '-', tr.cancelled ? 'ملغي' : 'ساري']));

  const submit = async () => {
    if (!sel) { toast({ title: 'اختر صنفاً للتحويل', variant: 'destructive' }); return; }
    const q = Number(qty);
    if (!q || q <= 0) { toast({ title: 'أدخل كمية صحيحة', variant: 'destructive' }); return; }
    if (q > avail) { toast({ title: 'رصيد غير كافٍ', description: `المتاح: ${avail}`, variant: 'destructive' }); return; }
    if (!toWarehouse.trim() || !toLocator.trim() || !toSubinv.trim()) { toast({ title: 'أدخل المخزن الرئيسي والموقع والمخزن الفرعي للوجهة', variant: 'destructive' }); return; }
    setSaving(true);
    try {
      let dest = items.find((i) => i.code === sel.code && i.locator === toLocator.trim() && i.subinv === toSubinv && i.warehouse === toWarehouse);
      if (!dest) {
        dest = await base44.entities.Item.create({ code: sel.code, description: sel.description, locator: toLocator.trim(), subinv: toSubinv, category: sel.category, uom: sel.uom, warehouse: toWarehouse, total: 0 });
      }
      const now = new Date().toISOString();
      const tr = await base44.entities.TransferTransaction.create({
        item_id: sel.id, dest_item_id: dest.id, code: sel.code, description: sel.description,
        from_locator: sel.locator, to_locator: toLocator.trim(), from_warehouse: sel.warehouse,
        to_warehouse: toWarehouse, from_subinv: sel.subinv, to_subinv: toSubinv,
        transfer_type: 'internal', quantity: q, date: now, notes, created_by_name: actorName(user),
      });
      const iss = await base44.entities.IssueTransaction.create({
        item_id: sel.id, code: sel.code, description: sel.description, locator: sel.locator,
        warehouse: sel.warehouse, quantity: q, date: now, notes: `تحويل -> ${toLocator.trim()} / ${toSubinv} (${toWarehouse})`,
        created_by_name: actorName(user), is_transfer: true, transfer_id: tr.id,
      });
      const rec = await base44.entities.ReceiptTransaction.create({
        item_id: dest.id, code: sel.code, description: sel.description, locator: toLocator.trim(),
        warehouse: toWarehouse, quantity: q, date: now, notes: `تحويل من ${sel.locator} / ${sel.subinv} (${sel.warehouse})`,
        created_by_name: actorName(user), is_transfer: true, transfer_id: tr.id,
      });
      addTransfer(tr); addIssue(iss); addReceipt(rec); upsertItem(dest);
      toast({ title: 'تم التحويل بنجاح' });
      setSel(null); setQty(''); setToLocator(''); setNotes('');
    } catch (e) {
      toast({ title: 'حدث خطأ', description: String(e.message || e), variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const cancel = async (tr) => {
    if (!confirm('إلغاء هذا التحويل واستعادة الرصيد في الطرفين؟')) return;
    const now = new Date().toISOString();
    await base44.entities.TransferTransaction.update(tr.id, { cancelled: true, cancelled_date: now });
    const linkedIssues = issues.filter((i) => i.transfer_id === tr.id);
    const linkedReceipts = receipts.filter((r) => r.transfer_id === tr.id);
    for (const i of linkedIssues) await base44.entities.IssueTransaction.update(i.id, { cancelled: true, cancelled_date: now });
    for (const r of linkedReceipts) await base44.entities.ReceiptTransaction.update(r.id, { cancelled: true, cancelled_date: now });
    patchTransfer(tr.id, { cancelled: true, cancelled_date: now });
    linkedIssues.forEach((i) => patchIssue(i.id, { cancelled: true, cancelled_date: now }));
    linkedReceipts.forEach((r) => patchReceipt(r.id, { cancelled: true, cancelled_date: now }));
    toast({ title: 'تم إلغاء التحويل — تم استعادة الأرصدة' });
  };

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="تحويل" subtitle="نقل صنف من مخزن فرعي إلى آخر داخل المخزن SK02" />
      {canTransfer ? (
      <Card className="p-5 rounded-xl border-border shadow-sm">
        <div className="grid md:grid-cols-2 gap-5">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>الصنف المراد تحويله (ابحث بالكود أو الوصف)</Label>
              <ItemPicker items={items} balanceMap={balanceMap} onSelect={(it) => { setSel(it); setToWarehouse(it.warehouse || 'SK02'); }} />
            </div>
            {sel && (
              <div className="rounded-lg border border-border bg-muted p-3 text-sm space-y-1">
                <div className="flex justify-between"><span className="text-muted-foreground">الكود</span><span className="font-medium">{sel.code}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">الوصف</span><span className="text-end">{sel.description}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">من الموقع</span><span className="font-medium">{sel.locator}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">من المخزن الفرعي</span><span className="font-medium">{sel.subinv}</span></div>
                <div className="flex justify-between border-t border-border pt-1 mt-1"><span className="text-muted-foreground">الرصيد المتاح</span><span className="font-bold text-lg">{avail}</span></div>
              </div>
            )}
          </div>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>المخزن الرئيسي الوجهة</Label>
              <Select value={toWarehouse} onValueChange={setToWarehouse}>
                <SelectTrigger><SelectValue placeholder="المخزن الرئيسي" /></SelectTrigger>
                <SelectContent>{WAREHOUSES.map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label>الموقع الوجهة</Label><Input value={toLocator} onChange={(e) => setToLocator(e.target.value)} placeholder="مثال: A08-R01-C02-08.02.01" /></div>
            <div className="space-y-1.5">
              <Label>المخزن الفرعي الوجهة</Label>
              <Select value={toSubinv} onValueChange={setToSubinv}>
                <SelectTrigger><SelectValue placeholder="المخزن الفرعي" /></SelectTrigger>
                <SelectContent>{SUBINVS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label>الكمية المحوّلة</Label><Input type="number" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="0" />{over && <p className="text-sm text-rose-600">الكمية تتجاوز الرصيد المتاح ({avail})</p>}</div>
            <div className="space-y-1.5"><Label>ملاحظات</Label><Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="ملاحظات اختيارية" /></div>
            <Button onClick={submit} disabled={saving || !sel || over} className="w-full"><Replace className="w-4 h-4 me-2" />{saving ? 'جارٍ الحفظ...' : 'تحويل'}</Button>
          </div>
        </div>
      </Card>
      ) : <NoPermission message="لا تملك صلاحية النقل داخل المخزن" />}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">سجل التحويلات</h2>
        {canExport && <Button variant="outline" onClick={exportXls}><FileSpreadsheet className="w-4 h-4 me-2" />تصدير Excel</Button>}
      </div>
      <Card className="rounded-xl border-border shadow-sm overflow-hidden">
        <Table wrapperClassName="max-h-[55vh]">
          <TableHeader className={TH}>
            <TableRow>
              <TableHead>Date</TableHead><TableHead className="w-28">Code</TableHead><TableHead>Description</TableHead>
              <TableHead>From</TableHead><TableHead>To</TableHead><TableHead className="text-end">Qty</TableHead>
              <TableHead>Notes</TableHead><TableHead>By</TableHead><TableHead>Status</TableHead><TableHead className="text-end">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={10} className="text-center text-muted-foreground py-10">جارٍ التحميل...</TableCell></TableRow>
            ) : internalTransfers.length === 0 ? (
              <TableRow><TableCell colSpan={10} className="text-center text-muted-foreground py-10">لا توجد تحويلات بعد</TableCell></TableRow>
            ) : internalTransfers.slice(0, visible).map((tr) => (
              <TableRow key={tr.id} className={tr.cancelled ? 'opacity-50 even:bg-muted/60' : 'even:bg-muted/60'}>
                <TableCell className="text-muted-foreground whitespace-nowrap">{tr.date ? new Date(tr.date).toLocaleString('ar') : '-'}</TableCell>
                <TableCell className="font-medium">{tr.code}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{tr.description}</TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap">{tr.from_locator} / {tr.from_subinv || tr.from_warehouse}</TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap">{tr.to_locator} / {tr.to_subinv || tr.to_warehouse}</TableCell>
                <TableCell className="text-end font-semibold tabular-nums">{tr.quantity}</TableCell>
                <TableCell className="text-muted-foreground max-w-xs truncate">{tr.notes || '-'}</TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap">{tr.created_by_name || '-'}</TableCell>
                <TableCell>{tr.cancelled ? <Badge variant="destructive">ملغي</Badge> : <Badge>ساري</Badge>}</TableCell>
                <TableCell className="text-end">{!tr.cancelled && <Button variant="ghost" size="icon" onClick={() => cancel(tr)} title="إلغاء واستعادة"><Ban className="w-4 h-4 text-amber-600" /></Button>}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      {internalTransfers.length > visible && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => setVisible((v) => v + 100)}>عرض المزيد ({internalTransfers.length - visible} متبقٍ)</Button>
        </div>
      )}
    </div>
  );
}
```

## src/pages/WarehouseTransfer.jsx
```jsx
import { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useInventoryData } from '@/hooks/useInventoryData';
import { buildBalanceMap, balanceOf } from '@/lib/inventory';
import { WAREHOUSES, WAITING_AREA } from '@/lib/warehouses';
import PageHeader from '@/components/PageHeader';
import ItemPicker from '@/components/ItemPicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Truck, Ban } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/lib/AuthContext';
import { can } from '@/lib/permissions';
import NoPermission from '@/components/NoPermission';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";

export default function WarehouseTransfer() {
  const { items, issues, receipts, transfers, loading, upsertItem, addTransfer, patchTransfer, addIssue, addReceipt, patchIssue, patchReceipt } = useInventoryData();
  const balanceMap = useMemo(() => buildBalanceMap(items, issues, receipts), [items, issues, receipts]);
  const [sel, setSel] = useState(null);
  const [toWarehouse, setToWarehouse] = useState('');
  const [qty, setQty] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const avail = sel ? balanceOf(sel, balanceMap) : 0;
  const over = sel && Number(qty) > avail;
  const sameWh = sel && toWarehouse && toWarehouse === sel.warehouse;

  const history = useMemo(() => transfers.filter((t) => t.transfer_type === 'external'), [transfers]);

  const submit = async () => {
    if (!sel) { toast({ title: 'اختر صنفاً للتحويل', variant: 'destructive' }); return; }
    const q = Number(qty);
    if (!q || q <= 0) { toast({ title: 'أدخل كمية صحيحة', variant: 'destructive' }); return; }
    if (q > avail) { toast({ title: 'رصيد غير كافٍ', description: `المتاح: ${avail}`, variant: 'destructive' }); return; }
    if (!toWarehouse) { toast({ title: 'اختر المخزن الوجهة', variant: 'destructive' }); return; }
    if (sameWh) { toast({ title: 'لا يمكن النقل لنفس المخزن', variant: 'destructive' }); return; }
    setSaving(true);
    try {
      const res = await base44.functions.invoke('warehouseTransfer', { action: 'create', source_item_id: sel.id, to_warehouse: toWarehouse, to_locator: WAITING_AREA, quantity: q, notes });
      const { transfer, issue, receipt, dest_item } = res.data;
      addTransfer(transfer); addIssue(issue); addReceipt(receipt); upsertItem(dest_item);
      toast({ title: 'تم النقل بين المخازن بنجاح' });
      setSel(null); setQty(''); setToWarehouse(''); setNotes('');
    } catch (e) {
      const msg = e?.response?.data?.error || e?.message || String(e);
      toast({ title: 'حدث خطأ', description: String(msg), variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const cancel = async (tr) => {
    if (!confirm('إلغاء هذا النقل واستعادة الرصيد في الطرفين؟')) return;
    try {
      const res = await base44.functions.invoke('warehouseTransfer', { action: 'cancel', transfer_id: tr.id });
      const { transfer, issues: iss, receipts: rec } = res.data;
      patchTransfer(transfer.id, { cancelled: true, cancelled_date: transfer.cancelled_date });
      iss.forEach((i) => patchIssue(i.id, { cancelled: true, cancelled_date: i.cancelled_date }));
      rec.forEach((r) => patchReceipt(r.id, { cancelled: true, cancelled_date: r.cancelled_date }));
      toast({ title: 'تم إلغاء النقل — تم استعادة الأرصدة' });
    } catch (e) {
      const msg = e?.response?.data?.error || e?.message || String(e);
      toast({ title: 'تعذر الإلغاء', description: String(msg), variant: 'destructive' });
    }
  };

  if (!can(user, 'perm_transfer_external')) return <div className="p-6"><NoPermission message="لا تملك صلاحية النقل بين المخازن" /></div>;

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="نقل بين المخازن" subtitle="نقل صنف من مخزن رئيسي إلى مخزن آخر، ويهبط تلقائياً في منطقة Waiting Area" />
      <Card className="p-5 rounded-xl border-border shadow-sm">
        <div className="grid md:grid-cols-2 gap-5">
          <div className="space-y-4">
            <div className="space-y-1.5"><Label>الصنف المراد نقله (ابحث بالكود أو الوصف)</Label><ItemPicker items={items} balanceMap={balanceMap} onSelect={setSel} /></div>
            {sel && (
              <div className="rounded-lg border border-border bg-muted p-3 text-sm space-y-1">
                <div className="flex justify-between"><span className="text-muted-foreground">الكود</span><span className="font-medium">{sel.code}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">الوصف</span><span className="text-end">{sel.description}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">المخزن الرئيسي (المصدر)</span><span className="font-medium">{sel.warehouse}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">المخزن الفرعي</span><span className="font-medium">{sel.subinv}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">الموقع</span><span className="font-medium">{sel.locator}</span></div>
                <div className="flex justify-between border-t border-border pt-1 mt-1"><span className="text-muted-foreground">الرصيد المتاح</span><span className="font-bold text-lg">{avail}</span></div>
              </div>
            )}
          </div>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>المخزن الرئيسي الوجهة</Label>
              <Select value={toWarehouse} onValueChange={setToWarehouse}>
                <SelectTrigger><SelectValue placeholder="اختر المخزن الوجهة" /></SelectTrigger>
                <SelectContent>{WAREHOUSES.filter((w) => w !== sel?.warehouse).map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}</SelectContent>
              </Select>
              {toWarehouse && (<p className="text-xs text-muted-foreground">سيتم إيداع الصنف في منطقة <span className="font-medium">Waiting Area</span> داخل مخزن {toWarehouse}.</p>)}
              {sameWh && <p className="text-sm text-rose-600">لا يمكن النقل لنفس المخزن</p>}
            </div>
            <div className="space-y-1.5"><Label>الكمية المنقولة</Label><Input type="number" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="0" />{over && <p className="text-sm text-rose-600">الكمية تتجاوز الرصيد المتاح ({avail})</p>}</div>
            <div className="space-y-1.5"><Label>ملاحظات</Label><Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="ملاحظات اختيارية" /></div>
            <Button onClick={submit} disabled={saving || !sel || over || !toWarehouse || sameWh} className="w-full"><Truck className="w-4 h-4 me-2" />{saving ? 'جارٍ الحفظ...' : 'نقل بين المخازن'}</Button>
          </div>
        </div>
      </Card>
      <h2 className="text-lg font-semibold">سجل النقل بين المخازن</h2>
      <Card className="rounded-xl border-border shadow-sm overflow-hidden">
        <Table wrapperClassName="max-h-[55vh]">
          <TableHeader className={TH}>
            <TableRow>
              <TableHead>Date</TableHead><TableHead className="w-28">Code</TableHead><TableHead>Description</TableHead>
              <TableHead>From WH</TableHead><TableHead>To WH</TableHead><TableHead>Locator</TableHead>
              <TableHead className="text-end">Qty</TableHead><TableHead>Notes</TableHead><TableHead>By</TableHead>
              <TableHead>Status</TableHead><TableHead className="text-end">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={11} className="text-center text-muted-foreground py-10">جارٍ التحميل...</TableCell></TableRow>
            ) : history.length === 0 ? (
              <TableRow><TableCell colSpan={11} className="text-center text-muted-foreground py-10">لا توجد عمليات نقل بين المخازن بعد</TableCell></TableRow>
            ) : history.map((tr) => (
              <TableRow key={tr.id} className={tr.cancelled ? 'opacity-50 even:bg-muted/60' : 'even:bg-muted/60'}>
                <TableCell className="text-muted-foreground whitespace-nowrap">{tr.date ? new Date(tr.date).toLocaleString('ar') : '-'}</TableCell>
                <TableCell className="font-medium">{tr.code}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{tr.description}</TableCell>
                <TableCell className="text-muted-foreground">{tr.from_warehouse}</TableCell>
                <TableCell className="text-muted-foreground font-medium">{tr.to_warehouse}</TableCell>
                <TableCell className="text-muted-foreground">{tr.to_locator}</TableCell>
                <TableCell className="text-end font-semibold tabular-nums">{tr.quantity}</TableCell>
                <TableCell className="text-muted-foreground max-w-xs truncate">{tr.notes || '-'}</TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap">{tr.created_by_name || '-'}</TableCell>
                <TableCell>{tr.cancelled ? <Badge variant="destructive">ملغي</Badge> : <Badge>ساري</Badge>}</TableCell>
                <TableCell className="text-end">{!tr.cancelled && <Button variant="ghost" size="icon" onClick={() => cancel(tr)} title="إلغاء واستعادة"><Ban className="w-4 h-4 text-amber-600" /></Button>}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
```

## src/pages/Profile.jsx
```jsx
import { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import PageHeader from '@/components/PageHeader';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { userField } from '@/lib/permissions';
import { Lock, Loader2 } from 'lucide-react';

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirm) { toast({ title: 'كلمتا المرور غير متطابقتين', variant: 'destructive' }); return; }
    if (!currentPassword || !newPassword) { toast({ title: 'أدخل جميع الحقول', variant: 'destructive' }); return; }
    setSaving(true);
    try {
      const { base44 } = await import('@/api/base44Client');
      await base44.auth.changePassword({ userId: user.id, currentPassword, newPassword });
      toast({ title: 'تم تغيير كلمة المرور' });
      setCurrentPassword(''); setNewPassword(''); setConfirm('');
    } catch (err) {
      const msg = err.status === 401 ? 'كلمة المرور الحالية غير صحيحة' : err.status === 422 ? 'كلمة المرور الجديدة لا تفي بالشروط' : (err.message || 'حدث خطأ');
      toast({ title: msg, variant: 'destructive' });
    } finally { setSaving(false); }
  };

  return (
    <div className="p-6 space-y-5 max-w-2xl">
      <PageHeader title="الملف الشخصي" subtitle="بيانات حسابك وتغيير كلمة المرور" />
      <Card className="p-5 rounded-xl border-border shadow-sm space-y-3 text-sm">
        <Row label="الاسم" value={user?.full_name || '-'} />
        <Row label="البريد الإلكتروني" value={user?.email || '-'} />
        <Row label="الصلاحية" value={<Badge>{user?.role === 'admin' ? 'أدمن' : 'مستخدم'}</Badge>} />
        <Row label="المخزن المخصص" value={userField(user, 'warehouse') || '-'} />
      </Card>
      <Card className="p-5 rounded-xl border-border shadow-sm">
        <div className="flex items-center gap-2 mb-4"><Lock className="w-4 h-4 text-indigo-500" /><h2 className="font-semibold">تغيير كلمة المرور</h2></div>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5"><Label>كلمة المرور الحالية</Label><Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="••••••••" required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>كلمة المرور الجديدة</Label><Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" required /></div>
            <div className="space-y-1.5"><Label>تأكيد كلمة المرور</Label><Input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="••••••••" required /></div>
          </div>
          <Button type="submit" disabled={saving}>{saving ? <><Loader2 className="w-4 h-4 me-2 animate-spin" />جارٍ الحفظ...</> : 'تغيير كلمة المرور'}</Button>
        </form>
      </Card>
    </div>
  );
}

function Row({ label, value }) {
  return (<div className="flex justify-between border-b border-border/60 pb-2 last:border-0"><span className="text-muted-foreground">{label}</span><span className="font-medium text-end">{value}</span></div>);
}
```

## src/pages/Users.jsx
```jsx
import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import PageHeader from '@/components/PageHeader';
import NoPermission from '@/components/NoPermission';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/components/ui/use-toast';
import { WAREHOUSES } from '@/lib/warehouses';
import { Save } from 'lucide-react';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";

const PERMS = [
  { key: 'perm_issue', label: 'صرف' },
  { key: 'perm_receipt', label: 'استلام' },
  { key: 'perm_transfer_internal', label: 'نقل داخل المخزن' },
  { key: 'perm_transfer_external', label: 'نقل بين المخازن' },
  { key: 'perm_export', label: 'تصدير Excel' },
];

const initDraft = (u) => ({
  role: u.role || 'user',
  warehouse: u.warehouse ?? u.data?.warehouse ?? '',
  perm_issue: u.perm_issue ?? u.data?.perm_issue ?? false,
  perm_receipt: u.perm_receipt ?? u.data?.perm_receipt ?? false,
  perm_transfer_internal: u.perm_transfer_internal ?? u.data?.perm_transfer_internal ?? false,
  perm_transfer_external: u.perm_transfer_external ?? u.data?.perm_transfer_external ?? false,
  perm_export: u.perm_export ?? u.data?.perm_export ?? false,
});

export default function Users() {
  const { user: me } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const list = await base44.entities.User.list();
      setUsers(Array.isArray(list) ? list : list?.data || []);
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  if (me?.role !== 'admin') return <div className="p-6"><NoPermission message="هذه الصفحة مخصصة للأدمن فقط" /></div>;

  const getDraft = (u) => drafts[u.id] || initDraft(u);
  const setField = (u, k, v) => setDrafts((d) => ({ ...d, [u.id]: { ...getDraft(u), [k]: v } }));

  const save = async (u) => {
    setSavingId(u.id);
    try {
      await base44.entities.User.update(u.id, getDraft(u));
      toast({ title: 'تم حفظ صلاحيات المستخدم' });
      setDrafts((d) => { const n = { ...d }; delete n[u.id]; return n; });
      load();
    } catch (e) {
      toast({ title: 'حدث خطأ', description: String(e.message || e), variant: 'destructive' });
    } finally { setSavingId(null); }
  };

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="المستخدمون" subtitle="إدارة الصلاحيات وتخصيص المخازن" />
      <Card className="rounded-xl border-border shadow-sm overflow-hidden">
        <Table wrapperClassName="max-h-[calc(100vh-220px)]">
          <TableHeader className={TH}>
            <TableRow>
              <TableHead>الاسم</TableHead>
              <TableHead>البريد</TableHead>
              <TableHead>الصلاحية</TableHead>
              <TableHead>المخزن</TableHead>
              {PERMS.map((p) => <TableHead key={p.key} className="text-center">{p.label}</TableHead>)}
              <TableHead className="text-end">حفظ</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4 + PERMS.length + 1} className="text-center text-muted-foreground py-10">جارٍ التحميل...</TableCell></TableRow>
            ) : users.length === 0 ? (
              <TableRow><TableCell colSpan={4 + PERMS.length + 1} className="text-center text-muted-foreground py-10">لا يوجد مستخدمون</TableCell></TableRow>
            ) : users.map((u) => {
              const d = getDraft(u);
              return (
                <TableRow key={u.id} className="even:bg-muted/60 align-middle">
                  <TableCell className="font-medium">{u.full_name || '-'}</TableCell>
                  <TableCell className="text-muted-foreground">{u.email || '-'}</TableCell>
                  <TableCell>
                    <Select value={d.role} onValueChange={(v) => setField(u, 'role', v)}>
                      <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="admin">أدمن</SelectItem><SelectItem value="user">مستخدم</SelectItem></SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Select value={d.warehouse} onValueChange={(v) => setField(u, 'warehouse', v)}>
                      <SelectTrigger className="w-24"><SelectValue placeholder="—" /></SelectTrigger>
                      <SelectContent>{WAREHOUSES.map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}</SelectContent>
                    </Select>
                  </TableCell>
                  {PERMS.map((p) => (
                    <TableCell key={p.key} className="text-center"><Checkbox checked={d[p.key]} onCheckedChange={(v) => setField(u, p.key, v)} /></TableCell>
                  ))}
                  <TableCell className="text-end">
                    <Button size="sm" onClick={() => save(u)} disabled={savingId === u.id}>{savingId === u.id ? '...' : <><Save className="w-4 h-4 me-1" />حفظ</>}</Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
      <p className="text-xs text-muted-foreground">الأدمن يملك صلاحيات كاملة تلقائياً ويتجاوز كل القيود. المستخدم العادي يرى فقط بيانات المخزن المخصص له.</p>
    </div>
  );
}
```

---

نهاية الجزء 2. تابع صفحات المصادقة والكيانات والدالة الخلفية في `src/SOURCE_CODE_3.md`.