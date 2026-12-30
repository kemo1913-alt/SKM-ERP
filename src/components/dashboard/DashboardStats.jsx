import { Card } from '@/components/ui/card';
import { Boxes, Scale, ArrowUpFromLine, ArrowDownToLine } from 'lucide-react';
import { useLang } from '@/lib/i18n';

const tones = {
  indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
  rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300',
};

function StatCard({ icon: Icon, label, value, tone }) {
  return (
    <Card className="rounded-xl border-border shadow-sm p-4 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${tones[tone]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <div className="text-sm text-muted-foreground">{label}</div>
        <div className="text-xl font-bold text-foreground tabular-nums">{value}</div>
      </div>
    </Card>
  );
}

export default function DashboardStats({ items, balanceMap, issues, receipts }) {
  const { t } = useLang();

  const today = new Date().toDateString();
  const isToday = (r) => !r.cancelled && (r.date ? new Date(r.date).toDateString() === today : false);

  const totalBalance = Object.values(balanceMap || {}).reduce((s, v) => s + (Number(v) || 0), 0);
  const issuesToday = (issues || []).filter(isToday).length;
  const receiptsToday = (receipts || []).filter(isToday).length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <StatCard icon={Boxes} label={t('عدد الأصناف')} value={items.length.toLocaleString()} tone="indigo" />
      <StatCard icon={Scale} label={t('إجمالي الرصيد')} value={totalBalance.toLocaleString()} tone="indigo" />
      <StatCard icon={ArrowUpFromLine} label={t('صرف اليوم')} value={issuesToday.toLocaleString()} tone="rose" />
      <StatCard icon={ArrowDownToLine} label={t('استلام اليوم')} value={receiptsToday.toLocaleString()} tone="emerald" />
    </div>
  );
}