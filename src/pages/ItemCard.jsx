import { useMemo, useState } from 'react';
import { useInventoryData } from '@/hooks/useInventoryData';
import { balanceOf, exportToExcel, inDateRange } from '@/lib/inventory';
import PageHeader from '@/components/PageHeader';
import ItemPicker from '@/components/ItemPicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Search, FileText, FileSpreadsheet, Package, ArrowDownToLine, ArrowUpFromLine, Scale } from 'lucide-react';
import { useLang } from '@/lib/i18n';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";

const num = (v) => Number(v) || 0;

export default function ItemCard() {
  const { items, issues, receipts, transfers, balanceMap, loading } = useInventoryData();
  const { t } = useLang();
  const [sel, setSel] = useState(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [visible, setVisible] = useState(200);

  const code = sel?.code || '';

  const data = useMemo(() => {
    if (!code) return { opening: 0, totalIn: 0, totalOut: 0, closing: 0, movs: [] };
    const baseTotal = items.filter((i) => i.code === code).reduce((s, i) => s + num(i.total), 0);
    const recs = receipts.filter((r) => !r.is_transfer && !r.cancelled && r.code === code);
    const iss = issues.filter((i) => !i.is_transfer && !i.cancelled && i.code === code);
    const trs = transfers.filter((t) => !t.cancelled && t.code === code);

    const before = (arr) => arr.filter((x) => x.date && (!from || new Date(x.date).getTime() < new Date(from).getTime()));
    const inR = (arr) => arr.filter((x) => inDateRange(x.date, from, to));

    const inBefore = before(recs).reduce((s, r) => s + num(r.quantity), 0);
    const outBefore = before(iss).reduce((s, i) => s + num(i.quantity), 0);
    const opening = baseTotal + inBefore - outBefore;

    const inRange = inR(recs).reduce((s, r) => s + num(r.quantity), 0);
    const outRange = inR(iss).reduce((s, i) => s + num(i.quantity), 0);
    const closing = opening + inRange - outRange;

    const movs = [];
    inR(recs).forEach((r) => movs.push({ date: r.date, type: 'استلام', party: r.party || '-', locator: r.locator, warehouse: r.warehouse, qty: num(r.quantity), by: r.created_by_name }));
    inR(iss).forEach((i) => movs.push({ date: i.date, type: 'صرف', party: i.party || '-', locator: i.locator, warehouse: i.warehouse, qty: -num(i.quantity), by: i.created_by_name }));
    inR(trs).forEach((t) => movs.push({ date: t.date, type: t.transfer_type === 'external' ? 'نقل' : 'تحويل', party: `${t.from_warehouse} ← ${t.to_warehouse}`, locator: t.to_locator, warehouse: t.to_warehouse, qty: 0, by: t.created_by_name }));
    movs.sort((a, b) => new Date(a.date) - new Date(b.date));

    let run = opening;
    movs.forEach((m) => { run += m.qty; m.balance = run; });

    return { opening, totalIn: inRange, totalOut: outRange, closing, movs };
  }, [code, items, issues, receipts, transfers, from, to]);

  const exportXls = () => {
    exportToExcel(
      `كارت صنف ${code}`,
      ['Date', 'Type', 'Party', 'Locator', 'Warehouse', 'In', 'Out', 'Balance'],
      data.movs.map((m) => [m.date ? new Date(m.date).toLocaleString('ar') : '-', m.type, m.party, m.locator, m.warehouse, m.qty > 0 ? m.qty : 0, m.qty < 0 ? -m.qty : 0, m.balance])
    );
  };

  return (
    <div className="p-6 space-y-5">
      <PageHeader title={t('كارت صنف')} subtitle={t('استعراض حركة صنف معين مع الرصيد الافتتاحي والختامي والجاري')} />

      <Card className="p-5 rounded-xl border-border shadow-sm">
        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label>{t('الصنف (ابحث بالكود أو الوصف)')}</Label>
            <ItemPicker items={items} balanceMap={balanceMap} onSelect={setSel} />
          </div>
          <div className="space-y-1.5">
            <Label>{t('من تاريخ')}</Label>
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>{t('إلى تاريخ')}</Label>
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
        </div>
        {sel && (
          <div className="mt-3 text-sm text-muted-foreground">
            {t('الرصيد الحالي')} <b className="text-foreground">{balanceOf(sel, balanceMap)}</b> — {t('المخزن')} <b className="text-foreground">{sel.warehouse}</b>
          </div>
        )}
      </Card>

      {sel && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard icon={Scale} label={t('الرصيد الافتتاحي')} value={data.opening} tone="slate" />
            <StatCard icon={ArrowDownToLine} label={t('إجمالي الوارد')} value={data.totalIn} tone="emerald" />
            <StatCard icon={ArrowUpFromLine} label={t('إجمالي الصادر')} value={data.totalOut} tone="rose" />
            <StatCard icon={Package} label={t('الرصيد الختامي')} value={data.closing} tone="indigo" />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-semibold flex items-center gap-2"><FileText className="w-5 h-5 text-primary" />{t('تفاصيل الحركة')}</h2>
            <Badge variant="secondary">{data.movs.length} {t('حركة')}</Badge>
            <Button variant="outline" onClick={exportXls} className="me-auto"><FileSpreadsheet className="w-4 h-4 me-2" />{t('تصدير Excel')}</Button>
          </div>

          <Card className="rounded-xl border-border shadow-sm overflow-hidden">
            <Table wrapperClassName="max-h-[55vh]">
              <TableHeader className={TH}>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Party</TableHead>
                  <TableHead>Locator</TableHead>
                  <TableHead>Warehouse</TableHead>
                  <TableHead className="text-end">In</TableHead>
                  <TableHead className="text-end">Out</TableHead>
                  <TableHead className="text-end">Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-10">{t('جارٍ التحميل...')}</TableCell></TableRow>
                ) : data.movs.length === 0 ? (
                  <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-10">{t('لا توجد حركات في النطاق المحدد')}</TableCell></TableRow>
                ) : data.movs.slice(0, visible).map((m, i) => (
                  <TableRow key={i} className="even:bg-muted/60">
                    <TableCell className="text-muted-foreground whitespace-nowrap">{m.date ? new Date(m.date).toLocaleString('ar') : '-'}</TableCell>
                    <TableCell><Badge variant="outline">{m.type}</Badge></TableCell>
                    <TableCell className="text-muted-foreground">{m.party}</TableCell>
                    <TableCell className="text-muted-foreground">{m.locator}</TableCell>
                    <TableCell className="text-muted-foreground">{m.warehouse}</TableCell>
                    <TableCell className="text-end font-semibold text-emerald-600 tabular-nums">{m.qty > 0 ? m.qty : 0}</TableCell>
                    <TableCell className="text-end font-semibold text-rose-600 tabular-nums">{m.qty < 0 ? -m.qty : 0}</TableCell>
                    <TableCell className="text-end font-bold tabular-nums text-foreground">{m.balance}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
          {data.movs.length > visible && (
            <div className="flex justify-center">
              <Button variant="outline" onClick={() => setVisible((v) => v + 200)}>{t('عرض المزيد')} ({data.movs.length - visible} {t('متبقٍ')})</Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

const tones = {
  slate: 'bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
  rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300',
  indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300',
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