import { useLang } from '@/lib/i18n';

export default function NoPermission({ message }) {
  const { t } = useLang();
  const text = t(message || 'لا تملك صلاحية للقيام بهذه العملية');
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300 p-4 text-sm">
      {text}
    </div>
  );
}