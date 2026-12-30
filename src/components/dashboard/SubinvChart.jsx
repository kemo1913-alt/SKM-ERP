import { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card } from '@/components/ui/card';
import { PieChart as PieIcon } from 'lucide-react';
import { useLang } from '@/lib/i18n';

const COLORS = [
  'hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))',
  'hsl(var(--chart-4))', 'hsl(var(--chart-5))', 'hsl(217 91% 60%)',
  'hsl(280 65% 60%)', 'hsl(340 75% 60%)',
];

const tooltipStyle = {
  background: 'hsl(var(--popover))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 8,
  color: 'hsl(var(--popover-foreground))',
  fontSize: 12,
};

export default function SubinvChart({ items, balanceMap }) {
  const { t } = useLang();

  const data = useMemo(() => {
    const map = {};
    items.forEach((it) => {
      const k = it.subinv || '—';
      map[k] = (map[k] || 0) + (balanceMap[it.id] ?? Number(it.total) ?? 0);
    });
    return Object.entries(map)
      .map(([subinv, balance]) => ({ subinv, balance }))
      .sort((a, b) => b.balance - a.balance);
  }, [items, balanceMap]);

  return (
    <Card className="rounded-xl border-border shadow-sm p-4">
      <div className="flex items-center gap-2 mb-3">
        <PieIcon className="w-4 h-4 text-indigo-500" />
        <h3 className="font-semibold">{t('توزيع المخزون حسب المخزن الفرعي')}</h3>
      </div>
      {data.length === 0 ? (
        <p className="text-sm text-muted-foreground py-10 text-center">{t('لا توجد بيانات')}</p>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie data={data} dataKey="balance" nameKey="subinv" cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={2}>
              {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: 11, color: 'hsl(var(--muted-foreground))' }} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}