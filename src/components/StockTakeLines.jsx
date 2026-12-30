import { balanceOf } from '@/lib/inventory';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Trash2 } from 'lucide-react';

// Basket of stock-take lines: system balance vs counted quantity per item.
export default function StockTakeLines({ lines, balanceMap, onCountedChange, onRemove }) {
  if (!lines.length) return null;
  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted">
            <TableHead className="w-28">Code</TableHead>
            <TableHead className="text-center">Description</TableHead>
            <TableHead>Locator</TableHead>
            <TableHead className="text-center">System</TableHead>
            <TableHead className="text-center w-32">Counted</TableHead>
            <TableHead className="text-center">Diff</TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {lines.map((ln, idx) => {
            const bal = balanceOf(ln.item, balanceMap);
            const counted = ln.counted === '' ? null : Number(ln.counted);
            const diff = counted !== null && !Number.isNaN(counted) ? counted - bal : null;
            return (
              <TableRow key={ln.item.id + '-' + idx}>
                <TableCell className="font-medium">{ln.item.code}</TableCell>
                <TableCell className="text-muted-foreground max-w-xs truncate">{ln.item.description}</TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap">{ln.item.locator}</TableCell>
                <TableCell className="text-end tabular-nums">{bal}</TableCell>
                <TableCell className="text-end">
                  <Input type="number" value={ln.counted} onChange={(e) => onCountedChange(idx, e.target.value)} className="w-24 ms-auto text-end" min="0" />
                </TableCell>
                <TableCell className={`text-end font-semibold tabular-nums ${diff === null ? 'text-muted-foreground' : diff === 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {diff === null ? '—' : diff > 0 ? `+${diff}` : diff}
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" onClick={() => onRemove(idx)} title="حذف"><Trash2 className="w-4 h-4 text-rose-600" /></Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}