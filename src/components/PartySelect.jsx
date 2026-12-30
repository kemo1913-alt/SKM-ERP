import { useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, Plus } from 'lucide-react';

export default function PartySelect({ value, onChange, suggestions = [], placeholder = 'الجهة المستلمة', newHint = 'اكتب اسماً جديداً لإضافة جهة جديدة' }) {
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    const t = value.trim().toLowerCase();
    return suggestions
      .filter((s) => !t || s.name.toLowerCase().includes(t))
      .filter((s) => s.name.toLowerCase() !== t)
      .slice(0, 12);
  }, [suggestions, value]);

  return (
    <div className="relative">
      <Input
        value={value}
        onChange={(e) => { onChange(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder={placeholder}
        className="pe-9"
      />
      <ChevronDown className="w-4 h-4 text-muted-foreground absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      {open && filtered.length > 0 && (
        <div className="absolute z-30 mt-1 w-full rounded-lg border border-border bg-popover shadow-lg max-h-64 overflow-auto">
          {filtered.map((s) => (
            <button
              key={s.name}
              type="button"
              onMouseDown={(e) => { e.preventDefault(); onChange(s.name); setOpen(false); }}
              className="flex items-center justify-between w-full px-3 py-2 text-sm hover:bg-muted transition-colors text-start"
            >
              <span className="text-foreground truncate">{s.name}</span>
              <Badge variant="secondary" className="shrink-0 ms-2">{s.count}</Badge>
            </button>
          ))}
          <div className="px-3 py-1.5 text-[11px] text-muted-foreground border-t border-border/60 flex items-center gap-1">
            <Plus className="w-3 h-3" /> {newHint}
          </div>
        </div>
      )}
    </div>
  );
}