import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useInventoryData } from '@/hooks/useInventoryData';
import { useLang } from '@/lib/i18n';

// Shown when the inventory snapshot failed to load (server / database down).
export default function DataErrorBanner() {
  const { loadError, reload, itemsLoading } = useInventoryData();
  const { t } = useLang();
  if (!loadError) return null;
  return (
    <div className="mx-4 mt-4 rounded-lg border border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300 px-4 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 text-sm">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <div>
          <div>{t('تعذر تحميل البيانات من قاعدة البيانات — تحقق من تشغيل السيرفر ثم أعد المحاولة')}</div>
          {typeof loadError === 'string' && <div className="text-xs opacity-80 mt-0.5 break-all" dir="ltr">{loadError}</div>}
        </div>
      </div>
      <Button size="sm" variant="outline" onClick={() => reload()} disabled={itemsLoading}>
        <RefreshCw className="w-4 h-4 me-1" />{t('إعادة المحاولة')}
      </Button>
    </div>
  );
}