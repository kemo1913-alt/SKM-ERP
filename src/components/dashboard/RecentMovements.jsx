import { useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { History } from 'lucide-react';
import { useLang } from '@/lib/i18n';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";

export default function RecentMovements({ issues, receipts, transfers }) {
  const { t } = useLang();

  const rows = useMemo(() => {
    const all = [
      ...issues.map((r) => ({ ...r, kind: 'issue' })),
      ...receipts.map((r) => ({ ...r, kind: 'receipt' })),
      ...transfers.map((r) => ({ ...r, kind: 'transfer', project: '', warehouse: r.from_warehouse })),
    ];
    return all
      .sort((a, b) => new Date(b.date || b.created_date || 0) - new Date(a.date || a.created_date || 0))
      .slice(0, 8);
  }, [issues, receipts, transfers]);

  const kindMeta = {
    issue: { label: t('صرف'), cls: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300' },
    receipt: { label: t('استلام'), cls: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300' },
    transfer: { label: t('تحويل'), cls: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300' },
  };

  return (
    <Card className="rounded-xl border-border shadow-sm overflow-hidden">
      <div className="flex items-center gap-2 p-4 pb-3">
        <History className="w-4 h-4 text-indigo-500" />
        <h3 className="font-semibold">{t('آخر الحركات')}</h3>
      </div>
      <Table wrapperClassName="max-h-96">
        <TableHeader className={TH}>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Code</TableHead>
            <TableHead>Description</TableHead>
            <TableHead className="text-end">Qty</TableHead>
            <TableHead>project</TableHead>
            <TableHead>Warehouse</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">{t('لا توجد حركات بعد')}</TableCell></TableRow>
          ) : rows.map((r) => {
            const meta = kindMeta[r.kind];
            return (
              <TableRow key={r.id} className="even:bg-muted/60">
                <TableCell className="text-muted-foreground whitespace-nowrap">
                  {r.date ? new Date(r.date).toLocaleDateString() : '—'}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={`border-0 ${meta.cls}`}>{meta.label}</Badge>
                </TableCell>
                <TableCell className="font-medium text-foreground">{r.code}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{r.description}</TableCell>
                <TableCell className="text-end font-semibold tabular-nums text-foreground">
                  {Number(r.quantity) || 0}{r.cancelled ? ` (${t('ملغي')})` : ''}
                </TableCell>
                <TableCell className="text-muted-foreground">{r.party || '—'}</TableCell>
                <TableCell className="text-muted-foreground">{r.warehouse || '—'}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}