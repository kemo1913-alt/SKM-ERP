import { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { Card } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';
import { useLang } from '@/lib/i18n';

const tooltipStyle = {
  background: 'hsl(var(--popover))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 8,
  color: 'hsl(var(--popover-foreground))',
  fontSize: 12,
};

export default function TopMovedItems({ items, issues, receipts }) {
  const { t } = useLang();

  const top = useMemo(() => {
    const map = {};
    receipts.filter((r) => !r.cancelled && r.item_id).forEach((r) => {
      map[r.item_id] = (map[r.item_id] || 0) + (Number(r.quantity) || 0);
    });
    issues.filter((r) => !r.cancelled && r.item_id).forEach((r) => {
      map[r.item_id] = (map[r.item_id] || 0) + (Number(r.quantity) || 0);
    });
    return Object.entries(map)
      .map(([id, qty]) => ({ code: items.find((x) => x.id === id)?.code || '—', qty }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 8);
  }, [items, issues, receipts]);

  return (
    <Card className="rounded-xl border-border shadow-sm p-4">
      <div className="flex items-center gap-2 mb-3">
        <TrendingUp className="w-4 h-4 text-indigo-500" />
        <h3 className="font-semibold">{t('الأصناف الأكثر حركة')}</h3>
      </div>
      {top.length === 0 ? (
        <p className="text-sm text-muted-foreground py-10 text-center">{t('لا توجد حركات بعد')}</p>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={top} layout="vertical" margin={{ left: 10, right: 16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
            <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
            <YAxis type="category" dataKey="code" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} width={100} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'hsl(var(--muted))' }} />
            <Bar dataKey="qty" name={t('الكمية')} radius={[0, 4, 4, 0]} fill="hsl(var(--chart-4))" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}