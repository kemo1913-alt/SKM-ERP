import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X } from 'lucide-react';

export default function DateRangeFilter({ from, to, onFromChange, onToDateChange }) {
  const hasValue = from || to;
  return (
    <div className="flex items-center gap-2">
      <Input type="date" value={from} onChange={(e) => onFromChange(e.target.value)} className="w-40" aria-label="من تاريخ" />
      <span className="text-muted-foreground text-sm">إلى</span>
      <Input type="date" value={to} onChange={(e) => onToDateChange(e.target.value)} className="w-40" aria-label="إلى تاريخ" />
      {hasValue && (
        <Button variant="ghost" size="icon" onClick={() => { onFromChange(''); onToDateChange(''); }} title="مسح الفلترة">
          <X className="w-4 h-4" />
        </Button>
      )}
    </div>
  );
}