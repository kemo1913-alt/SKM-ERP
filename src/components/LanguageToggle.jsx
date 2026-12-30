import { useLang } from '@/lib/i18n';
import { Languages } from 'lucide-react';

export default function LanguageToggle({ className = '' }) {
  const { lang, toggle } = useLang();
  return (
    <button
      onClick={toggle}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors ${className}`}
      title={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
    >
      <Languages className="w-4 h-4" />
      {lang === 'ar' ? 'English' : 'العربية'}
    </button>
  );
}