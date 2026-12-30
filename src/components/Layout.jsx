import { Outlet, NavLink } from 'react-router-dom';
import { LayoutDashboard, Boxes, ArrowUpFromLine, ArrowDownToLine, Replace, Truck, ClipboardCheck, FileBarChart, FileText, LogOut, User, Users, Bookmark } from 'lucide-react';
import { InventoryProvider } from '@/hooks/useInventoryData';
import ThemeToggle from '@/components/ThemeToggle';
import LanguageToggle from '@/components/LanguageToggle';
import LowStockAlerts from '@/components/LowStockAlerts';
import { useAuth } from '@/lib/AuthContext';
import { useLang } from '@/lib/i18n';
import { isAdmin, can, userField } from '@/lib/permissions';

export default function Layout() {
  const { user, logout } = useAuth();
  const { t, dir } = useLang();

  const nav = [
    { to: '/dashboard', label: t('لوحة المؤشرات'), icon: LayoutDashboard },
    { to: '/items', label: t('الأصناف'), icon: Boxes },
    { to: '/issue', label: t('صرف'), icon: ArrowUpFromLine },
    { to: '/receipt', label: t('استلام'), icon: ArrowDownToLine },
    { to: '/transfer', label: t('تحويل'), icon: Replace },
    { to: '/warehouse-transfer', label: t('نقل بين المخازن'), icon: Truck, perm: 'perm_transfer_external' },
    { to: '/stock-take', label: t('جرد فعلي'), icon: ClipboardCheck },
    { to: '/item-card', label: t('كارت صنف'), icon: FileText },
    { to: '/reports', label: t('التقارير'), icon: FileBarChart },
    { to: '/users', label: t('المستخدمون'), icon: Users, adminOnly: true },
    { to: '/profile', label: t('الملف الشخصي'), icon: User },
  ];

  return (
    <InventoryProvider>
    <div className="min-h-screen flex bg-background" dir={dir}>
      <aside className="w-64 shrink-0 bg-gradient-to-b from-slate-900 to-slate-950 text-slate-300 flex flex-col sticky top-0 h-screen border-e border-slate-800">
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white leading-tight">{t('نظام المخازن')}</div>
              <div className="text-[11px] text-slate-400">{t('إدارة المخزون')}</div>
            </div>
          </div>
          <LowStockAlerts />
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <div className="px-3 pt-2 pb-1 text-[11px] font-semibold text-slate-500 tracking-wider">{t('القائمة الرئيسية')}</div>
          {nav.filter((n) => (!n.adminOnly || isAdmin(user)) && (!n.perm || can(user, n.perm))).map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-800/60 space-y-1">
          <div className="px-3 py-2 mb-1 rounded-lg bg-slate-800/40 text-xs">
            <div className="font-medium text-slate-200 truncate">{user?.full_name || user?.email || '—'}</div>
            <div className="text-slate-400">{isAdmin(user) ? t('أدمن') : (userField(user, 'warehouse') === 'ALL' ? t('كل المخازن') : (userField(user, 'warehouse') ? `${t('مخزن')} ${userField(user, 'warehouse')}` : t('مستخدم')))}</div>
          </div>
          <ThemeToggle />
          <LanguageToggle />
          <button
            onClick={() => logout(true)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            {t('تسجيل الخروج')}
          </button>
        </div>
      </aside>
      <main className="flex-1 min-w-0">
        <Outlet />
      </main>
    </div>
    </InventoryProvider>
  );
}