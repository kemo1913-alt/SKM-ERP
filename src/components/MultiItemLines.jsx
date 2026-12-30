import { balanceOf } from '@/lib/inventory';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Trash2 } from 'lucide-react';

export default function MultiItemLines({ lines, balanceMap, onQtyChange, onRemove, showBalance = true, onLocatorChange }) {
  if (!lines.length) return null;
  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted">
            <TableHead className="w-28">Code</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Locator</TableHead>
            {showBalance && <TableHead className="text-end">Avail</TableHead>}
            <TableHead className="text-end w-32">Qty</TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {lines.map((ln, idx) => {
            const bal = showBalance ? balanceOf(ln.item, balanceMap) : null;
            const over = showBalance && Number(ln.qty) > bal;
            return (
              <TableRow key={ln.item.id + '-' + idx}>
                <TableCell className="font-medium">{ln.item.code}</TableCell>
                <TableCell className="text-muted-foreground max-w-xs truncate">{ln.item.description}</TableCell>
                <TableCell className="whitespace-nowrap">
                  {onLocatorChange ? (
                    <Input
                      value={ln.locator ?? ln.item.locator ?? ''}
                      onChange={(e) => onLocatorChange(idx, e.target.value)}
                      className="w-28 h-8"
                      placeholder="Locator"
                      title="يمكن تغيير الموقع — موقع جديد سينشئ كرت صنف جديد"
                    />
                  ) : (
                    <span className="text-muted-foreground">{ln.locator || ln.item.locator}</span>
                  )}
                </TableCell>
                {showBalance && <TableCell className={`text-end tabular-nums ${over ? 'text-rose-600 font-semibold' : ''}`}>{bal}</TableCell>}
                <TableCell className="text-end">
                  <Input type="number" value={ln.qty} onChange={(e) => onQtyChange(idx, e.target.value)} className="w-24 ms-auto text-end" />
                  {over && <p className="text-xs text-rose-600 mt-1">يتجاوز</p>}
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