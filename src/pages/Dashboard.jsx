import { useInventoryData } from '@/hooks/useInventoryData';
import PageHeader from '@/components/PageHeader';
import DashboardStats from '@/components/dashboard/DashboardStats';
import MovementChart from '@/components/dashboard/MovementChart';
import TopMovedItems from '@/components/dashboard/TopMovedItems';
import SubinvChart from '@/components/dashboard/SubinvChart';
import RecentMovements from '@/components/dashboard/RecentMovements';
import { useLang } from '@/lib/i18n';

export default function Dashboard() {
  const { items, issues, receipts, transfers, balanceMap, loading } = useInventoryData();
  const { t } = useLang();

  return (
    <div className="p-6 space-y-5">
      <PageHeader title={t('لوحة المؤشرات')} subtitle={t('نظرة عامة على المخزون والحركات')} />

      {loading ? (
        <div className="py-16 text-center text-muted-foreground">{t('جارٍ التحميل...')}</div>
      ) : (
        <>
          <DashboardStats items={items} balanceMap={balanceMap} issues={issues} receipts={receipts} />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <MovementChart issues={issues} receipts={receipts} />
            <TopMovedItems items={items} issues={issues} receipts={receipts} />
            <SubinvChart items={items} balanceMap={balanceMap} />
            <RecentMovements issues={issues} receipts={receipts} transfers={transfers} />
          </div>
        </>
      )}
    </div>
  );
}