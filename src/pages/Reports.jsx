import { useEffect, useMemo, useState } from 'react';
import { mongoEntities } from '@/lib/mongoEntities';
import { useInventoryData } from '@/hooks/useInventoryData';
import { balanceOf, exportToExcel, exportWorkbook, inDateRange } from '@/lib/inventory';
import { WAREHOUSES, SUBINVS } from '@/lib/warehouses';
import PageHeader from '@/components/PageHeader';
import DateRangeFilter from '@/components/DateRangeFilter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { ArrowUpFromLine, ArrowDownToLine, Replace, Truck, Scale, ClipboardCheck, FileText, FileSpreadsheet, Search, Filter, DatabaseBackup, AlarmClock } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { isAdmin, can, userWarehouse } from '@/lib/permissions';
import NoPermission from '@/components/NoPermission';
import { useLang } from '@/lib/i18n';
import { useToast } from '@/components/ui/use-toast';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";

const REPORTS = [
  { id: 'issues', label: 'حركات الصرف', icon: ArrowUpFromLine },
  { id: 'receipts', label: 'حركات الاستلام', icon: ArrowDownToLine },
  { id: 'internal_transfers', label: 'التحويلات الداخلية', icon: Replace },
  { id: 'warehouse_transfers', label: 'النقل بين المخازن', icon: Truck },
  { id: 'balances', label: 'أرصدة الأصناف', icon: Scale },
  { id: 'expiry', label: 'قرب انتهاء الصلاحية', icon: AlarmClock },
  { id: 'stocktake', label: 'الجرد الفعلي', icon: ClipboardCheck },
  { id: 'item_card', label: 'كشف حركة صنف', icon: FileText },
];

// statusText is defined inside the component so it can access the i18n `t`.

export default function Reports() {
  const { items, issues, receipts, transfers, balanceMap, loading } = useInventoryData();
  const { user } = useAuth();
  const admin = isAdmin(user);
  const canExport = can(user, 'perm_export');
  const myWh = userWarehouse(user);
  if (!admin) return <div className="p-6"><NoPermission message={t('لا تملك صلاحية عرض التقارير')} /></div>;
  const [active, setActive] = useState('issues');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [warehouse, setWarehouse] = useState(myWh && !admin && myWh !== 'ALL' ? myWh : 'all');
  const [subinv, setSubinv] = useState('all');
<<<<<<< HEAD
  const [expiryDays, setExpiryDays] = useState('90');
=======
>>>>>>> 9073798e6b4fbdaae11f27f57cdd46e6f60fb2d0
  const [code, setCode] = useState('');
  const [party, setParty] = useState('');
  const [includeCancelled, setIncludeCancelled] = useState(true);
  const [stocktakes, setStocktakes] = useState([]);
  const [visible, setVisible] = useState(200);
  const { t } = useLang();
  const { toast } = useToast();

  const downloadBackup = () => {
    const stamp = new Date().toISOString().slice(0, 16).replace('T', '_').replace(':', '-');
    const d = (v) => (v ? new Date(v).toLocaleString('ar') : '-');
    exportWorkbook(`backup_${stamp}`, [
      {
        name: 'Items',
        headers: ['Code', 'Description', 'Locator', 'Subinv', 'Category', 'UOM', 'Warehouse', 'Total'],
        rows: items.map((i) => [i.code, i.description, i.locator, i.subinv, i.category, i.uom, i.warehouse, i.total]),
      },
      {
        name: 'Issues',
        headers: ['Date', 'Code', 'Description', 'Party', 'Order No', 'Locator', 'Warehouse', 'Qty', 'Notes', 'By', 'Cancelled'],
        rows: issues.map((r) => [d(r.date), r.code, r.description, r.party, r.order_number, r.locator, r.warehouse, r.quantity, r.notes, r.created_by_name, r.cancelled ? 'Y' : '']),
      },
      {
        name: 'Receipts',
        headers: ['Date', 'Code', 'Description', 'Party', 'Invoice No', 'Locator', 'Warehouse', 'Qty', 'Notes', 'By', 'Cancelled'],
        rows: receipts.map((r) => [d(r.date), r.code, r.description, r.party, r.invoice_number, r.locator, r.warehouse, r.quantity, r.notes, r.created_by_name, r.cancelled ? 'Y' : '']),
      },
      {
        name: 'Transfers',
        headers: ['Date', 'Code', 'Description', 'Type', 'From WH', 'From Locator', 'To WH', 'To Locator', 'Qty', 'Notes', 'By', 'Cancelled'],
        rows: transfers.map((r) => [d(r.date), r.code, r.description, r.transfer_type, r.from_warehouse, r.from_locator, r.to_warehouse, r.to_locator, r.quantity, r.notes, r.created_by_name, r.cancelled ? 'Y' : '']),
      },
      {
        name: 'StockTake',
        headers: ['Date', 'Code', 'Description', 'Locator', 'Warehouse', 'System', 'Counted', 'Diff', 'Reason', 'By', 'Status'],
        rows: stocktakes.map((r) => [d(r.counted_date), r.code, r.description, r.locator, r.warehouse, r.system_balance, r.counted_quantity, r.difference, r.reason, r.counted_by_name, r.status]),
      },
    ]);
    toast({ title: t('تم تنزيل النسخة الاحتياطية') });
  };
  const statusText = (c) => (c ? t('ملغي') : t('ساري'));

  useEffect(() => {
    mongoEntities.StockTake.list('-created_date', 1000).then(setStocktakes).catch(() => {});
  }, []);

  const whMatch = (w) => warehouse === 'all' || w === warehouse;
  const codeMatch = (c) => !code || (c || '').toLowerCase().includes(code.trim().toLowerCase());
  const partyMatch = (p) => !party || (p || '').toLowerCase().includes(party.trim().toLowerCase());
  const subinvs = useMemo(() => [...new Set([...SUBINVS, ...items.map((i) => i.subinv).filter(Boolean)])], [items]);
  const subMatch = (s) => subinv === 'all' || s === subinv;
  const subCodes = useMemo(() => (subinv === 'all' ? null : new Set(items.filter((i) => i.subinv === subinv).map((i) => i.code))), [items, subinv]);
  const subMatchCode = (c) => !subCodes || subCodes.has(c);

  const report = useMemo(() => {
    const ct = code.trim().toLowerCase();
    const cmatch = (c) => !ct || (c || '').toLowerCase().includes(ct);
    const pm = (p) => !party || (p || '').toLowerCase().includes(party.trim().toLowerCase());
    const dateOk = (d) => inDateRange(d, from, to);

    if (active === 'issues') {
      const rows = issues.filter((r) => !r.is_transfer && (includeCancelled || !r.cancelled) && dateOk(r.date) && whMatch(r.warehouse) && cmatch(r.code) && pm(r.party) && subMatchCode(r.code));
      return {
        headers: ['Date', 'Code', 'Description', 'Party', 'Order No', 'Locator', 'Warehouse', 'Qty', 'Notes', 'By', 'Status'],
        rows: rows.map((r) => [r.date ? new Date(r.date).toLocaleString('ar') : '-', r.code, r.description, r.party || '-', r.order_number || '-', r.locator, r.warehouse, r.quantity, r.notes || '-', r.created_by_name || '-', statusText(r.cancelled)]),
        count: rows.length, qty: rows.reduce((s, r) => s + (Number(r.quantity) || 0), 0),
      };
    }
    if (active === 'receipts') {
      const rows = receipts.filter((r) => !r.is_transfer && (includeCancelled || !r.cancelled) && dateOk(r.date) && whMatch(r.warehouse) && cmatch(r.code) && pm(r.party) && subMatchCode(r.code));
      return {
        headers: ['Date', 'Code', 'Description', 'Party', 'Invoice No', 'Locator', 'Warehouse', 'Qty', 'Notes', 'By', 'Status'],
        rows: rows.map((r) => [r.date ? new Date(r.date).toLocaleString('ar') : '-', r.code, r.description, r.party || '-', r.invoice_number || '-', r.locator, r.warehouse, r.quantity, r.notes || '-', r.created_by_name || '-', statusText(r.cancelled)]),
        count: rows.length, qty: rows.reduce((s, r) => s + (Number(r.quantity) || 0), 0),
      };
    }
    if (active === 'internal_transfers') {
      const rows = transfers.filter((r) => r.transfer_type !== 'external' && (includeCancelled || !r.cancelled) && dateOk(r.date) && (whMatch(r.from_warehouse) || whMatch(r.to_warehouse)) && cmatch(r.code) && (subMatchCode(r.code) || subMatch(r.from_subinv) || subMatch(r.to_subinv)));
      return {
        headers: ['Date', 'Code', 'Description', 'From', 'To', 'Qty', 'Notes', 'By', 'Status'],
        rows: rows.map((r) => [r.date ? new Date(r.date).toLocaleString('ar') : '-', r.code, r.description, `${r.from_locator} / ${r.from_subinv || r.from_warehouse}`, `${r.to_locator} / ${r.to_subinv || r.to_warehouse}`, r.quantity, r.notes || '-', r.created_by_name || '-', statusText(r.cancelled)]),
        count: rows.length, qty: rows.reduce((s, r) => s + (Number(r.quantity) || 0), 0),
      };
    }
    if (active === 'warehouse_transfers') {
      const rows = transfers.filter((r) => r.transfer_type === 'external' && (includeCancelled || !r.cancelled) && dateOk(r.date) && (whMatch(r.from_warehouse) || whMatch(r.to_warehouse)) && cmatch(r.code) && (subMatchCode(r.code) || subMatch(r.from_subinv) || subMatch(r.to_subinv)));
      return {
        headers: ['Date', 'Code', 'Description', 'From WH', 'To WH', 'Locator', 'Qty', 'Notes', 'By', 'Status'],
        rows: rows.map((r) => [r.date ? new Date(r.date).toLocaleString('ar') : '-', r.code, r.description, r.from_warehouse, r.to_warehouse, r.to_locator, r.quantity, r.notes || '-', r.created_by_name || '-', statusText(r.cancelled)]),
        count: rows.length, qty: rows.reduce((s, r) => s + (Number(r.quantity) || 0), 0),
      };
    }
    if (active === 'balances') {
      const rows = items.filter((i) => whMatch(i.warehouse) && subMatch(i.subinv) && cmatch(i.code));
      return {
        headers: ['Code', 'Description', 'Category', 'Locator', 'Subinv', 'Warehouse', 'Balance'],
        rows: rows.map((i) => [i.code, i.description, i.category, i.locator, i.subinv, i.warehouse, balanceOf(i, balanceMap)]),
        count: rows.length, qty: rows.reduce((s, i) => s + balanceOf(i, balanceMap), 0),
      };
    }
    if (active === 'stocktake') {
      const rows = stocktakes.filter((r) => dateOk(r.counted_date) && whMatch(r.warehouse) && cmatch(r.code) && (subMatch(r.subinv) || subMatchCode(r.code)));
      const slabel = (s) => (s === 'approved' ? t('معتمد') : s === 'rejected' ? t('مرفوض') : t('قيد المراجعة'));
      return {
        headers: ['Date', 'Code', 'Description', 'Locator', 'Warehouse', 'System', 'Counted', 'Diff', 'Reason', 'By', 'Status', 'Approved By'],
        rows: rows.map((r) => [r.counted_date ? new Date(r.counted_date).toLocaleString('ar') : '-', r.code, r.description, r.locator, r.warehouse, r.system_balance, r.counted_quantity, r.difference, r.reason || '-', r.counted_by_name || '-', slabel(r.status), r.approved_by_name || '-']),
        count: rows.length, qty: rows.reduce((s, r) => s + (Number(r.difference) || 0), 0),
      };
    }
    if (active === 'expiry') {
      const limit = expiryDays === 'all' ? Infinity : Number(expiryDays);
      const rows = items
        .filter((i) => i.expiry_date && whMatch(i.warehouse) && subMatch(i.subinv) && cmatch(i.code))
        .map((i) => ({ ...i, d: new Date(i.expiry_date) }))
        .filter((i) => !isNaN(i.d) && (i.d.getTime() - Date.now()) / 86400000 <= limit)
        .sort((a, b) => a.d - b.d);
      return {
        headers: ['Code', 'Description', 'Locator', 'Subinv', 'Warehouse', 'Expiry Date', 'Days Left', 'Balance', 'Total'],
        rows: rows.map((i) => [i.code, i.description, i.locator, i.subinv, i.warehouse, i.d.toLocaleDateString('ar'), Math.floor((i.d.getTime() - Date.now()) / 86400000), balanceOf(i, balanceMap), i.total]),
        count: rows.length, qty: rows.reduce((s, i) => s + balanceOf(i, balanceMap), 0),
      };
    }
    // item_card
    if (active === 'item_card') {
      if (!ct) return { headers: ['—'], rows: [], count: 0, qty: 0, hint: t('اكتب كود الصنف لعرض كل حركاته') };
      const matched = items.filter((i) => cmatch(i.code) && subMatch(i.subinv));
      const movs = [];
      issues.filter((r) => !r.is_transfer && (includeCancelled || !r.cancelled) && cmatch(r.code) && dateOk(r.date) && whMatch(r.warehouse) && subMatchCode(r.code)).forEach((r) => movs.push({ date: r.date, type: 'صرف', party: r.party, locator: r.locator, warehouse: r.warehouse, qty: -(Number(r.quantity) || 0), notes: r.notes, by: r.created_by_name, status: statusText(r.cancelled) }));
      receipts.filter((r) => !r.is_transfer && (includeCancelled || !r.cancelled) && cmatch(r.code) && dateOk(r.date) && whMatch(r.warehouse) && subMatchCode(r.code)).forEach((r) => movs.push({ date: r.date, type: 'استلام', party: r.party, locator: r.locator, warehouse: r.warehouse, qty: Number(r.quantity) || 0, notes: r.notes, by: r.created_by_name, status: statusText(r.cancelled) }));
      transfers.filter((r) => (includeCancelled || !r.cancelled) && cmatch(r.code) && dateOk(r.date) && (whMatch(r.from_warehouse) || whMatch(r.to_warehouse)) && (subMatchCode(r.code) || subMatch(r.from_subinv) || subMatch(r.to_subinv))).forEach((r) => movs.push({ date: r.date, type: r.transfer_type === 'external' ? 'نقل' : 'تحويل', party: `${r.from_warehouse} → ${r.to_warehouse}`, locator: r.to_locator, warehouse: r.to_warehouse, qty: 0, notes: r.notes, by: r.created_by_name, status: statusText(r.cancelled) }));
      movs.sort((a, b) => new Date(a.date) - new Date(b.date));
      return {
        headers: ['Date', 'Type', 'Party', 'Locator', 'Warehouse', 'Qty', 'Notes', 'By', 'Status'],
        rows: movs.map((m) => [m.date ? new Date(m.date).toLocaleString('ar') : '-', m.type, m.party || '-', m.locator, m.warehouse, m.qty, m.notes || '-', m.by || '-', m.status]),
        count: movs.length, qty: movs.reduce((s, m) => s + m.qty, 0), extra: matched.length ? `${t('الرصيد الحالي')}: ${balanceOf(matched[0], balanceMap)}` : '',
      };
    }
    return { headers: [], rows: [], count: 0, qty: 0 };
<<<<<<< HEAD
  }, [active, issues, receipts, transfers, items, stocktakes, balanceMap, from, to, warehouse, subinv, expiryDays, code, party, includeCancelled]);
=======
  }, [active, issues, receipts, transfers, items, stocktakes, balanceMap, from, to, warehouse, subinv, code, party, includeCancelled]);
>>>>>>> 9073798e6b4fbdaae11f27f57cdd46e6f60fb2d0

  const exportXls = () => {
    const label = REPORTS.find((r) => r.id === active)?.label || 'Report';
    exportToExcel(label, report.headers, report.rows);
  };

  if (!canExport && !admin) return <div className="p-6"><NoPermission message={t('لا تملك صلاحية عرض التقارير')} /></div>;

  const ActiveIcon = REPORTS.find((r) => r.id === active)?.icon;

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title={t('التقارير')}
        subtitle={t('استخراج تقارير شاملة عن الحركات والأرصدة والجرد وتصديرها إلى Excel')}
        action={admin ? (
          <Button variant="outline" onClick={downloadBackup} disabled={loading} className="gap-2">
            <DatabaseBackup className="w-4 h-4" />{t('نسخة احتياطية كاملة')}
          </Button>
        ) : undefined}
      />

      <div className="flex flex-wrap gap-2">
        {REPORTS.map((r) => {
          const Icon = r.icon;
          return (
            <Button key={r.id} variant={active === r.id ? 'default' : 'outline'} onClick={() => { setActive(r.id); setVisible(200); }} className="gap-2">
              <Icon className="w-4 h-4" />{t(r.label)}
            </Button>
          );
        })}
      </div>

      <Card className="p-4 rounded-xl border-border shadow-sm">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs"><Filter className="w-3 h-3 inline me-1" />{t('نطاق التاريخ')}</Label>
            <DateRangeFilter from={from} to={to} onFromChange={setFrom} onToDateChange={setTo} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('المخزن')}</Label>
            <Select value={warehouse} onValueChange={setWarehouse}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('كل المخازن')}</SelectItem>
                {WAREHOUSES.map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('المخزن الفرعي')}</Label>
            <Select value={subinv} onValueChange={setSubinv}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('كل المخازن الفرعية')}</SelectItem>
                {subinvs.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('كود الصنف')}</Label>
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder={t('الكود أو جزء منه')} className="w-48 pr-9" />
            </div>
          </div>
          {(active === 'issues' || active === 'receipts' || active === 'item_card') && (
            <div className="space-y-1.5">
              <Label className="text-xs">{t('الجهة')}</Label>
              <Input value={party} onChange={(e) => setParty(e.target.value)} placeholder={t('الجهة')} className="w-40" />
            </div>
          )}
          {active === 'expiry' && (
            <div className="space-y-1.5">
              <Label className="text-xs">{t('خلال مدة')}</Label>
              <Select value={expiryDays} onValueChange={setExpiryDays}>
                <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">{t('30 يوم')}</SelectItem>
                  <SelectItem value="60">{t('60 يوم')}</SelectItem>
                  <SelectItem value="90">{t('90 يوم')}</SelectItem>
                  <SelectItem value="180">{t('180 يوم')}</SelectItem>
                  <SelectItem value="all">{t('كل التواريخ المسجلة')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="flex items-center gap-2 pb-2">
            <Switch checked={includeCancelled} onCheckedChange={setIncludeCancelled} id="inc" />
            <Label htmlFor="inc" className="text-xs">{t('تضمين الملغاة')}</Label>
          </div>
          {canExport && (
            <Button variant="outline" onClick={exportXls} disabled={!report.rows.length} className="me-auto">
              <FileSpreadsheet className="w-4 h-4 me-2" />{t('تصدير Excel')}
            </Button>
          )}
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <ActiveIcon className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold">{t(REPORTS.find((r) => r.id === active)?.label)}</h2>
        </div>
        <Badge variant="secondary">{report.count} {t('سجل')}</Badge>
        {(active !== 'balances' && active !== 'stocktake' && active !== 'expiry') && <Badge variant="secondary">{t('إجمالي الكمية')}: {report.qty}</Badge>}
        {(active === 'balances' || active === 'expiry') && <Badge variant="secondary">{t('إجمالي الرصيد')}: {report.qty}</Badge>}
        {active === 'stocktake' && <Badge variant="secondary">{t('صافي الفروقات')}: {report.qty}</Badge>}
        {report.extra && <Badge className="bg-indigo-600 text-white">{report.extra}</Badge>}
      </div>

      <Card className="rounded-xl border-border shadow-sm overflow-hidden text-center whitespace-nowrap">
        <Table wrapperClassName="max-h-[58vh]">
          <TableHeader className={TH}>
            <TableRow>
              {report.headers.map((h, i) => <TableHead key={i} className={'text-center' + (i >= report.headers.length - 1 ? 'text-center' : '')}>{h}</TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={report.headers.length || 1} className="text-center text-muted-foreground py-10">{t('جارٍ التحميل...')}</TableCell></TableRow>
            ) : report.hint ? (
              <TableRow><TableCell colSpan={report.headers.length || 1} className="text-center text-muted-foreground py-10">{report.hint}</TableCell></TableRow>
            ) : report.rows.length === 0 ? (
              <TableRow><TableCell colSpan={report.headers.length || 1} className="text-center text-muted-foreground py-10">{t('لا توجد بيانات مطابقة')}</TableCell></TableRow>
            ) : report.rows.slice(0, visible).map((row, ri) => (
              <TableRow key={ri} className="even:bg-muted/60">
                {row.map((c, ci) => (
                  <TableCell key={ci} className={`text-muted-foreground ${ci === 0 ? 'whitespace-nowrap' : ''} ${ci >= report.headers.length - 1 ? 'text-end' : ''}`}>{String(c)}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      {report.rows.length > visible && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => setVisible((v) => v + 200)}>{t('عرض المزيد')} ({report.rows.length - visible} {t('متبقٍ')})</Button>
        </div>
      )}
    </div>
  );
}