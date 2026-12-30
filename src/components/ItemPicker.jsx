import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function ItemPicker({ items, balanceMap, onSelect, placeholder = 'ابحث بالكود أو الوصف...' }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return items
      .filter(
        (i) =>
          (i.code || '').toLowerCase().includes(t) ||
          (i.description || '').toLowerCase().includes(t)
      )
      .slice(0, 200);
  }, [q, items]);

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder={placeholder}
          className="pr-9"
        />
      </div>
      {open && results.length > 0 && (
        <div className="absolute z-30 mt-1 w-full bg-popover border border-border rounded-lg shadow-lg max-h-72 overflow-auto">
          {results.map((it) => (
            <button
              key={it.id}
              type="button"
              onMouseDown={() => { onSelect(it); setQ(''); setOpen(false); }}
              className="w-full text-left px-3 py-2 hover:bg-muted border-b border-border/60 last:border-0"
            >
              <div className="flex justify-between gap-2">
                <span className="font-medium text-sm text-foreground">{it.code}</span>
                <span className="text-sm font-semibold text-foreground">
                  الرصيد: {balanceMap?.[it.id] ?? it.total}
                </span>
              </div>
              <div className="text-xs text-muted-foreground truncate">{it.description}</div>
              <div className="text-[11px] text-muted-foreground mt-0.5">
                الموقع: {it.locator} • {it.subinv} • {it.warehouse}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}