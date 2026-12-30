import { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { Card } from '@/components/ui/card';
import { CalendarDays } from 'lucide-react';
import { useLang } from '@/lib/i18n';

const tooltipStyle = {
  background: 'hsl(var(--popover))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 8,
  color: 'hsl(var(--popover-foreground))',
  fontSize: 12,
};

export default function MovementChart({ issues, receipts }) {
  const { t } = useLang();

  const data = useMemo(() => {
    const days = [];
    const dayKeys = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toDateString();
      dayKeys.push(key);
      days.push({ key, label: `${d.getDate()}/${d.getMonth() + 1}`, receipt: 0, issue: 0 });
    }
    const index = {};
    dayKeys.forEach((k, i) => { index[k] = days[i]; });
    receipts.filter((r) => !r.cancelled && r.date).forEach((r) => {
      const row = index[new Date(r.date).toDateString()];
      if (row) row.receipt += Number(r.quantity) || 0;
    });
    issues.filter((r) => !r.cancelled && r.date).forEach((r) => {
      const row = index[new Date(r.date).toDateString()];
      if (row) row.issue += Number(r.quantity) || 0;
    });
    return days;
  }, [issues, receipts]);

  const empty = data.every((d) => d.receipt === 0 && d.issue === 0);

  return (
    <Card className="rounded-xl border-border shadow-sm p-4">
      <div className="flex items-center gap-2 mb-3">
        <CalendarDays className="w-4 h-4 text-indigo-500" />
        <h3 className="font-semibold">{t('حركة آخر 7 أيام')}</h3>
      </div>
      {empty ? (
        <p className="text-sm text-muted-foreground py-10 text-center">{t('لا توجد حركات بعد')}</p>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="label" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
            <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'hsl(var(--muted))' }} />
            <Legend wrapperStyle={{ fontSize: 11, color: 'hsl(var(--muted-foreground))' }} />
            <Bar dataKey="receipt" name={t('استلام')} fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
            <Bar dataKey="issue" name={t('صرف')} fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}