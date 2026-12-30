import { useMemo, useState } from 'react';
import { mongoEntities } from '@/lib/mongoEntities';
import { useInventoryData } from '@/hooks/useInventoryData';
import { balanceOf } from '@/lib/inventory';
import { WAREHOUSES, SUBINVS } from '@/lib/warehouses';
import PageHeader from '@/components/PageHeader';
import ItemFormDialog from '@/components/ItemFormDialog';
import ImportItemsDialog from '@/components/ImportItemsDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Plus, Pencil, Trash2, Search, Upload } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/lib/AuthContext';
import { isAdmin } from '@/lib/permissions';
import { useLang } from '@/lib/i18n';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";

export default function Items() {
  const { items, issues, receipts, itemsLoading, movementsLoading, reload, balanceMap, upsertItem, removeItem } = useInventoryData();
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
  const { t } = useLang();

  const subinvs = useMemo(() => [...new Set([...SUBINVS, ...items.map((i) => i.subinv).filter(Boolean)])], [items]);
  const warehouses = useMemo(() => [...new Set([...WAREHOUSES, ...items.map((i) => i.warehouse).filter(Boolean)])], [items]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return items.filter(
      (i) =>
        (wh === 'all' || i.warehouse === wh) &&
        (sub === 'all' || i.subinv === sub) &&
        (!term || [i.code, i.description, i.locator, i.subinv, i.category].some((v) => (v || '').toLowerCase().includes(term)))
    );
  }, [items, q, sub, wh]);

  const totalQty = useMemo(
    () => filtered.reduce((s, it) => s + (Number(balanceOf(it, balanceMap)) || 0), 0),
    [filtered, balanceMap]
  );

  const add = () => { setEditItem(null); setDialogOpen(true); };
  const edit = (it) => { setEditItem(it); setDialogOpen(true); };
  const remove = async (it) => {
    if (!confirm(`حذف الصنف ${it.code}؟ لا يمكن التراجع عن هذا الإجراء.`)) return;
    try {
      await mongoEntities.Item.delete(it.id);
    } catch (e) {
      if (!/not found/i.test(String(e.message || e))) {
        toast({ title: t('حدث خطأ'), description: String(e.message || e), variant: 'destructive' });
        return;
      }
    }
    removeItem(it.id);
    toast({ title: t('تم حذف الصنف') });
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
      try { await mongoEntities.Item.delete(id); }
      catch (e) { if (!/not found/i.test(String(e.message || e))) { toast({ title: 'حدث خطأ', description: String(e.message || e), variant: 'destructive' }); } }
      removeItem(id);
    }
    setSelected(new Set());
    toast({ title: `${t('تم حذف الصنف')} (${ids.length})` });
  };

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title={t('الأصناف')}
        subtitle={`${items.length} ${t('صنف')}`}
        action={
          <div className="flex flex-wrap gap-2">
            {admin && selected.size > 0 && <Button variant="destructive" onClick={deleteSelected}><Trash2 className="w-4 h-4 me-2" />{t('حذف المحدد')} ({selected.size})</Button>}
            {admin && <Button variant="outline" onClick={() => setImportOpen(true)}><Upload className="w-4 h-4 me-2" />{t('استيراد CSV')}</Button>}
            {admin && <Button onClick={add}><Plus className="w-4 h-4 me-2" />{t('إضافة صنف')}</Button>}
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('ابحث بالكود أو الوصف أو الموقع...')} className="pr-9" />
        </div>
        <Select value={wh} onValueChange={setWh}>
          <SelectTrigger className="w-48"><SelectValue placeholder={t('كل المخازن')} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('كل المخازن')}</SelectItem>
            {warehouses.map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={sub} onValueChange={setSub}>
          <SelectTrigger className="w-48"><SelectValue placeholder={t('كل المخازن الفرعية')} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('كل المخازن الفرعية')}</SelectItem>
            {subinvs.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card className="rounded-xl border-border shadow-sm overflow-hidden">
        <Table wrapperClassName="max-h-[calc(100vh-240px)]">
          <TableHeader className={TH}>
            <TableRow>
              {admin && <TableHead className="w-10"><Checkbox checked={allSelected} onCheckedChange={toggleAll} aria-label={t('تحديد الكل')} /></TableHead>}
<<<<<<< HEAD
              <TableHead className="w-28 text-center">Code</TableHead>
              <TableHead className="text-center">Description</TableHead>
              <TableHead className="text-center">Locator</TableHead>
              <TableHead className="text-center">Subinv</TableHead>
              <TableHead className="text-center">Category</TableHead>
              <TableHead className="w-20 text-center">UOM</TableHead>
              <TableHead className="text-center">Warehouse</TableHead>
              <TableHead className="text-center">Expiry</TableHead>
              <TableHead className="text-center">Lot</TableHead>
=======
              <TableHead className="w-28">Code</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Locator</TableHead>
              <TableHead>Subinv</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="w-20">UOM</TableHead>
              <TableHead>Warehouse</TableHead>
>>>>>>> 9073798e6b4fbdaae11f27f57cdd46e6f60fb2d0
              <TableHead className="text-end">Balance</TableHead>
              <TableHead className="w-24 text-end">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {itemsLoading ? (
              <TableRow><TableCell colSpan={admin ? 12 : 11} className="text-center text-muted-foreground py-10">{t('جارٍ التحميل...')}</TableCell></TableRow>
            ) : filtered.length === 0 ? (
              <TableRow><TableCell colSpan={admin ? 12 : 11} className="text-center text-muted-foreground py-10">{t('لا توجد أصناف')}</TableCell></TableRow>
            ) : filtered.slice(0, visible).map((it) => (
<<<<<<< HEAD
              <TableRow key={it.id} className="even:bg-muted/60 text-center">
                {admin && <TableCell className="w-10"><Checkbox checked={selected.has(it.id)} onCheckedChange={() => toggle(it.id)} aria-label={t('تحديد')} /></TableCell>}
                <TableCell className="font-medium text-foreground">{it.code}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground text-center">{it.description}</TableCell>
                <TableCell className="text-muted-foreground text-center">{it.locator}</TableCell>
                <TableCell className="text-muted-foreground text-center">{it.subinv}</TableCell>
                <TableCell className="text-muted-foreground text-center">{it.category}</TableCell>
                <TableCell className="text-muted-foreground text-center">{it.uom}</TableCell>
                <TableCell className="text-muted-foreground text-center">{it.warehouse}</TableCell>
                <ExpiryCell value={it.expiry_date}/>
                <TableCell className="text-muted-foreground text-center">{it.lot_number}</TableCell>
                <TableCell className="text-end font-semibold tabular-nums text-foreground ">{movementsLoading ? '—' : balanceOf(it, balanceMap)}</TableCell>
=======
              <TableRow key={it.id} className="even:bg-muted/60">
                {admin && <TableCell className="w-10"><Checkbox checked={selected.has(it.id)} onCheckedChange={() => toggle(it.id)} aria-label={t('تحديد')} /></TableCell>}
                <TableCell className="font-medium text-foreground">{it.code}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{it.description}</TableCell>
                <TableCell className="text-muted-foreground">{it.locator}</TableCell>
                <TableCell className="text-muted-foreground">{it.subinv}</TableCell>
                <TableCell className="text-muted-foreground">{it.category}</TableCell>
                <TableCell className="text-muted-foreground">{it.uom}</TableCell>
                <TableCell className="text-muted-foreground">{it.warehouse}</TableCell>
                <TableCell className="text-end font-semibold tabular-nums text-foreground">{movementsLoading ? '—' : balanceOf(it, balanceMap)}</TableCell>
>>>>>>> 9073798e6b4fbdaae11f27f57cdd46e6f60fb2d0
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
          <Button variant="outline" onClick={() => setVisible((v) => v + 100)}>{t('عرض المزيد')} ({filtered.length - visible} {t('متبقٍ')})</Button>
        </div>
      )}

      {q.trim() !== '' && !itemsLoading && filtered.length > 0 && (
        <div className="flex justify-end">
          <Card className="px-4 py-2.5 flex items-center gap-4">
            <span className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Total Qty</span>
            <span className="text-xl font-bold tabular-nums text-foreground">{totalQty}</span>
          </Card>
        </div>
      )}

      <ItemFormDialog open={dialogOpen} onOpenChange={setDialogOpen} item={editItem} onSaved={upsertItem} />
      <ImportItemsDialog open={importOpen} onOpenChange={setImportOpen} onDone={reload} />
    </div>
  );
}

function ExpiryCell({ value }) {
  if (!value) return <TableCell className="text-muted-foreground">—</TableCell>;
  const d = new Date(value);
  if (isNaN(d)) return <TableCell className="text-muted-foreground">{value}</TableCell>;
  const days = Math.floor((d - new Date()) / 86400000);
  const cls = days < 0 ? 'text-red-500 font-medium' : days <= 30 ? 'text-amber-500 font-medium' : 'text-muted-foreground';
  return <TableCell className={cls}>{d.toLocaleDateString('ar')}</TableCell>;
}