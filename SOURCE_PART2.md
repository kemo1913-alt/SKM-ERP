# إدارة المخازن برو — كود المصدر (الجزء 2: المكوّنات والصفحات)

تابع لـ `SOURCE_PART1.md`. مكوّنات shadcn/ui في `src/components/ui/*` معيارية ولم تُضمّن.

---

## src/components/ScrollToTop.jsx
```jsx
import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const getHashId = (hash) => {
  const rawId = hash.slice(1);
  try { return decodeURIComponent(rawId); } catch { return rawId; }
};

export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType === "POP") return;
    if (hash) {
      const id = getHashId(hash);
      const timer = window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 50);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash, navigationType]);

  return null;
}
```

## src/components/ProtectedRoute.jsx
```jsx
import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';

const DefaultFallback = () => (
  <div className="fixed inset-0 flex items-center justify-center">
    <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
  </div>
);

export default function ProtectedRoute({ fallback = <DefaultFallback />, unauthenticatedElement }) {
  const { isAuthenticated, isLoadingAuth, authChecked, authError, checkUserAuth } = useAuth();

  useEffect(() => {
    if (!authChecked && !isLoadingAuth) checkUserAuth();
  }, [authChecked, isLoadingAuth, checkUserAuth]);

  if (isLoadingAuth || !authChecked) return fallback;

  if (authError) {
    if (authError.type === 'user_not_registered') return <UserNotRegisteredError />;
    return unauthenticatedElement;
  }

  if (!isAuthenticated) return unauthenticatedElement;

  return <Outlet />;
}
```

## src/components/PageHeader.jsx
```jsx
export default function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
```

## src/components/ThemeProvider.jsx
```jsx
import { ThemeProvider as NextThemesProvider } from 'next-themes';

export default function ThemeProvider({ children }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="light" enableSystem={false}>
      {children}
    </NextThemesProvider>
  );
}
```

## src/components/ThemeToggle.jsx
```jsx
import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = mounted && theme === 'dark';
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="w-full justify-start gap-3 text-slate-300 hover:bg-slate-800 hover:text-white"
      title={isDark ? 'الوضع الفاتح' : 'الوضع المظلم'}
    >
      {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      {isDark ? 'الوضع الفاتح' : 'الوضع المظلم'}
    </Button>
  );
}
```

## src/components/Layout.jsx
```jsx
import { Outlet, NavLink } from 'react-router-dom';
import { Boxes, Scale, ArrowUpFromLine, ArrowDownToLine, Replace, LogOut } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { InventoryProvider } from '@/hooks/useInventoryData';
import ThemeToggle from '@/components/ThemeToggle';

const nav = [
  { to: '/items', label: 'الأصناف', icon: Boxes },
  { to: '/balances', label: 'الأرصدة', icon: Scale },
  { to: '/issue', label: 'صرف', icon: ArrowUpFromLine },
  { to: '/receipt', label: 'استلام', icon: ArrowDownToLine },
  { to: '/transfer', label: 'تحويل', icon: Replace },
];

export default function Layout() {
  return (
    <div className="min-h-screen flex bg-background" dir="rtl">
      <aside className="w-64 shrink-0 bg-gradient-to-b from-slate-900 to-slate-950 text-slate-300 flex flex-col sticky top-0 h-screen border-e border-slate-800">
        <div className="h-16 flex items-center px-5 border-b border-slate-800/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white leading-tight">نظام المخازن</div>
              <div className="text-[11px] text-slate-400">إدارة المخزون</div>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <div className="px-3 pt-2 pb-1 text-[11px] font-semibold text-slate-500 tracking-wider">القائمة الرئيسية</div>
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-800/60 space-y-1">
          <ThemeToggle />
          <button
            onClick={() => base44.auth.logout()}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            تسجيل الخروج
          </button>
        </div>
      </aside>
      <main className="flex-1 min-w-0">
        <InventoryProvider>
          <Outlet />
        </InventoryProvider>
      </main>
    </div>
  );
}
```

## src/components/UserNotRegisteredError.jsx
```jsx
import React from 'react';

const UserNotRegisteredError = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-white to-slate-50">
      <div className="max-w-md w-full p-8 bg-white rounded-lg shadow-lg border border-slate-100">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-6 rounded-full bg-orange-100">
            <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-4">Access Restricted</h1>
          <p className="text-slate-600 mb-8">
            You are not registered to use this application. Please contact the app administrator to request access.
          </p>
          <div className="p-4 bg-slate-50 rounded-md text-sm text-slate-600">
            <p>If you believe this is an error, you can:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Verify you are logged in with the correct account</li>
              <li>Contact the app administrator for access</li>
              <li>Try logging out and back in again</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserNotRegisteredError;
```

## src/components/AuthLayout.jsx
```jsx
import React from "react";

export default function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary mb-4">
            <Icon className="w-7 h-7 text-primary-foreground" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{title}</h1>
          {subtitle && <p className="text-muted-foreground mt-2">{subtitle}</p>}
        </div>
        <div className="bg-card rounded-2xl shadow-sm border border-border p-8">{children}</div>
        {footer && <p className="text-center text-sm text-muted-foreground mt-6">{footer}</p>}
      </div>
    </div>
  );
}
```

## src/components/GoogleIcon.jsx
```jsx
import React from "react";

export default function GoogleIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}
```

## src/components/ItemPicker.jsx
```jsx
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
      .filter((i) => (i.code || '').toLowerCase().includes(t) || (i.description || '').toLowerCase().includes(t))
      .slice(0, 8);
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
                <span className="text-sm font-semibold text-foreground">الرصيد: {balanceMap?.[it.id] ?? it.total}</span>
              </div>
              <div className="text-xs text-muted-foreground truncate">{it.description}</div>
              <div className="text-[11px] text-muted-foreground mt-0.5">الموقع: {it.locator} • {it.subinv}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
```

## src/components/ItemFormDialog.jsx
```jsx
import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';

const SUBINVS = ['Zone 1', 'Zone 2', 'Zone 3', 'Zone 4', 'الساحة'];
const empty = { code: '', description: '', locator: '', subinv: 'Zone 1', category: '', uom: '', warehouse: 'SK02', total: 0 };

export default function ItemFormDialog({ open, onOpenChange, item, onSaved }) {
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => { setForm(item ? { ...item, total: item.total || 0 } : empty); }, [item, open]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    if (!form.code?.trim()) { toast({ title: 'الكود مطلوب', variant: 'destructive' }); return; }
    setSaving(true);
    try {
      const payload = { ...form, total: Number(form.total) || 0 };
      if (item) await base44.entities.Item.update(item.id, payload);
      else await base44.entities.Item.create(payload);
      toast({ title: item ? 'تم تعديل الصنف' : 'تم إضافة الصنف' });
      onSaved?.();
      onOpenChange(false);
    } catch (e) {
      toast({ title: 'حدث خطأ', description: String(e.message || e), variant: 'destructive' });
    } finally { setSaving(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>{item ? 'تعديل صنف' : 'إضافة صنف'}</DialogTitle></DialogHeader>
        <div className="grid grid-cols-2 gap-3 py-2">
          <Field label="الكود *"><Input value={form.code} onChange={(e) => set('code', e.target.value)} /></Field>
          <Field label="الوصف"><Input value={form.description} onChange={(e) => set('description', e.target.value)} /></Field>
          <Field label="الموقع"><Input value={form.locator} onChange={(e) => set('locator', e.target.value)} /></Field>
          <Field label="المخزن الفرعي">
            <Select value={form.subinv} onValueChange={(v) => set('subinv', v)}>
              <SelectTrigger><SelectValue placeholder="المخزن الفرعي" /></SelectTrigger>
              <SelectContent>{SUBINVS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="الفئة"><Input value={form.category} onChange={(e) => set('category', e.target.value)} /></Field>
          <Field label="وحدة القياس"><Input value={form.uom} onChange={(e) => set('uom', e.target.value)} /></Field>
          <Field label="المخزن"><Input value={form.warehouse} onChange={(e) => set('warehouse', e.target.value)} /></Field>
          <Field label="الرصيد الافتتاحي"><Input type="number" value={form.total} onChange={(e) => set('total', e.target.value)} /></Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>إلغاء</Button>
          <Button onClick={save} disabled={saving}>{saving ? 'جارٍ الحفظ...' : 'حفظ'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }) {
  return (<div className="space-y-1.5"><Label>{label}</Label>{children}</div>);
}
```

## src/components/PartySelect.jsx
```jsx
import { useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, Plus } from 'lucide-react';

export default function PartySelect({ value, onChange, suggestions = [] }) {
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    const t = value.trim().toLowerCase();
    return suggestions
      .filter((s) => !t || s.name.toLowerCase().includes(t))
      .filter((s) => s.name.toLowerCase() !== t)
      .slice(0, 12);
  }, [suggestions, value]);

  return (
    <div className="relative">
      <Input
        value={value}
        onChange={(e) => { onChange(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder="الجهة المستلمة"
        className="pe-9"
      />
      <ChevronDown className="w-4 h-4 text-muted-foreground absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      {open && filtered.length > 0 && (
        <div className="absolute z-30 mt-1 w-full rounded-lg border border-border bg-popover shadow-lg max-h-64 overflow-auto">
          {filtered.map((s) => (
            <button
              key={s.name}
              type="button"
              onMouseDown={(e) => { e.preventDefault(); onChange(s.name); setOpen(false); }}
              className="flex items-center justify-between w-full px-3 py-2 text-sm hover:bg-muted transition-colors text-start"
            >
              <span className="text-foreground truncate">{s.name}</span>
              <Badge variant="secondary" className="shrink-0 ms-2">{s.count}</Badge>
            </button>
          ))}
          <div className="px-3 py-1.5 text-[11px] text-muted-foreground border-t border-border/60 flex items-center gap-1">
            <Plus className="w-3 h-3" /> اكتب اسماً جديداً لإضافة جهة جديدة
          </div>
        </div>
      )}
    </div>
  );
}
```

## src/components/BalanceCharts.jsx
```jsx
import { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { Card } from '@/components/ui/card';
import { TrendingUp, PieChart as PieIcon } from 'lucide-react';
import { buildBalanceMap } from '@/lib/inventory';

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

export default function BalanceCharts({ items, issues, receipts }) {
  const balanceMap = useMemo(() => buildBalanceMap(items, issues, receipts), [items, issues, receipts]);

  const topItems = useMemo(() => {
    const map = {};
    issues.filter((i) => !i.cancelled && i.item_id).forEach((i) => {
      map[i.item_id] = (map[i.item_id] || 0) + (Number(i.quantity) || 0);
    });
    return Object.entries(map)
      .map(([id, qty]) => ({ code: items.find((x) => x.id === id)?.code || '—', qty }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 8);
  }, [items, issues]);

  const subData = useMemo(() => {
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
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Card className="rounded-xl border-border shadow-sm p-4">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-indigo-500" />
          <h3 className="font-semibold">الأصناف الأكثر طلباً (صرف)</h3>
        </div>
        {topItems.length === 0 ? (
          <p className="text-sm text-muted-foreground py-10 text-center">لا توجد بيانات صرف بعد</p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={topItems} layout="vertical" margin={{ left: 10, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
              <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
              <YAxis type="category" dataKey="code" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} width={100} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'hsl(var(--muted))' }} />
              <Bar dataKey="qty" name="الكمية المصروفة" radius={[0, 4, 4, 0]} fill="hsl(var(--chart-1))" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>

      <Card className="rounded-xl border-border shadow-sm p-4">
        <div className="flex items-center gap-2 mb-3">
          <PieIcon className="w-4 h-4 text-indigo-500" />
          <h3 className="font-semibold">توزيع المخزون حسب المخزن الفرعي</h3>
        </div>
        {subData.length === 0 ? (
          <p className="text-sm text-muted-foreground py-10 text-center">لا توجد بيانات</p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={subData} dataKey="balance" nameKey="subinv" cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={2}>
                {subData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 11, color: 'hsl(var(--muted-foreground))' }} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </Card>
    </div>
  );
}
```

## src/components/ImportItemsDialog.jsx
```jsx
import { useMemo, useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

function stripBom(s) { return s.charCodeAt(0) === 0xfeff ? s.slice(1) : s; }

function parseCSV(text) {
  text = stripBom(text);
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += c;
    } else if (c === '"') { inQuotes = true; }
    else if (c === ',' || c === '\t' || c === ';') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((v) => v.trim() !== '')) rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); if (row.some((v) => v.trim() !== '')) rows.push(row); }
  return rows;
}

const norm = (s) => (s || '').trim().toLowerCase();
function findCol(headers, names) { return headers.findIndex((h) => names.includes(norm(h))); }

function mapRows(rows) {
  if (!rows.length) return { records: [], headers: [] };
  const headers = rows[0].map((h) => h.trim());
  const cCode = findCol(headers, ['code', 'الكود', 'item code', 'رمز', 'item']);
  const cDesc = findCol(headers, ['description', 'desc', 'الوصف', 'البيان', 'name']);
  const cLoc = findCol(headers, ['locator', 'location', 'الموقع', 'الموقع الفعلي']);
  const cSub = findCol(headers, ['subinv', 'sub-inv', 'sub inventory', 'subinventory', 'المخزن الفرعي']);
  const cCat = findCol(headers, ['category', 'الفئة', 'التصنيف', 'group']);
  const cUom = findCol(headers, ['uom', 'unit', 'الوحدة', 'وحدة القياس']);
  const cTot = findCol(headers, ['total', 'quantity', 'qty', 'الكمية', 'quantity (total)', 'الرصيد', 'opening', 'رصيد افتتاحي', 'balance']);
  const cWh = findCol(headers, ['warehouse', 'wh', 'المخزن', 'المستودع']);
  const records = [];
  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const get = (idx) => (idx >= 0 ? (row[idx] || '').trim() : '');
    const code = get(cCode);
    if (!code) continue;
    records.push({
      code, description: get(cDesc), locator: get(cLoc), subinv: get(cSub),
      category: get(cCat), uom: get(cUom), total: Number(get(cTot)) || 0,
      warehouse: get(cWh) || 'SK02',
    });
  }
  return { records, headers };
}

const CHUNK = 500;

export default function ImportItemsDialog({ open, onOpenChange, onDone }) {
  const { toast } = useToast();
  const [records, setRecords] = useState([]);
  const [fileName, setFileName] = useState('');
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [result, setResult] = useState(null);
  const inputRef = useRef(null);

  const reset = () => {
    setRecords([]); setFileName(''); setImporting(false); setProgress({ done: 0, total: 0 }); setResult(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleFile = async (file) => {
    reset();
    if (!file) return;
    setFileName(file.name);
    const text = await file.text();
    const { records: recs } = mapRows(parseCSV(text));
    setRecords(recs);
    if (!recs.length) toast({ title: 'لم يتم العثور على بيانات صالحة', variant: 'destructive' });
  };

  const run = async () => {
    if (!records.length) return;
    setImporting(true);
    setProgress({ done: 0, total: records.length });
    let created = 0, failed = 0;
    try {
      for (let i = 0; i < records.length; i += CHUNK) {
        const batch = records.slice(i, i + CHUNK);
        try { await base44.entities.Item.bulkCreate(batch); created += batch.length; }
        catch { failed += batch.length; }
        setProgress({ done: Math.min(i + CHUNK, records.length), total: records.length });
      }
      setResult({ created, failed });
      toast({ title: `تم استيراد ${created} صنف${failed ? ` (${failed} فشل)` : ''}` });
      onDone?.();
    } catch (e) {
      toast({ title: 'حدث خطأ أثناء الاستيراد', description: String(e.message || e), variant: 'destructive' });
    } finally { setImporting(false); }
  };

  const close = () => { if (!importing) { reset(); onOpenChange?.(false); } };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-indigo-600" />
            استيراد أصناف من ملف CSV
          </DialogTitle>
          <DialogDescription>
            يجب أن يحتوي الملف على عمود Code على الأقل. الأعمدة المدعومة: Code, Description, Locator, Subinv, Category, UOM, Total, Warehouse. إذا لم يوجد عمود Warehouse يُعتمد SK02.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {!result ? (
            <>
              <div className="rounded-lg border-2 border-dashed border-border hover:border-indigo-400 transition-colors p-6 text-center">
                <input ref={inputRef} type="file" accept=".csv,text/csv" className="hidden"
                  onChange={(e) => handleFile(e.target.files?.[0])} />
                <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <Button variant="outline" onClick={() => inputRef.current?.click()} disabled={importing}>اختر ملف CSV</Button>
                {fileName && <p className="text-sm text-muted-foreground mt-2">{fileName}</p>}
              </div>
              {records.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">معاينة البيانات</span>
                    <Badge variant="secondary">{records.length} صنف</Badge>
                  </div>
                  {importing && (
                    <div className="space-y-1">
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full bg-indigo-600 transition-all" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
                      </div>
                      <p className="text-xs text-muted-foreground">{progress.done} / {progress.total}</p>
                    </div>
                  )}
                  <div className="max-h-48 overflow-auto rounded-lg border border-border">
                    <table className="w-full text-xs">
                      <thead className="bg-muted sticky top-0">
                        <tr>
                          <th className="px-2 py-1.5 text-start font-semibold text-muted-foreground">Code</th>
                          <th className="px-2 py-1.5 text-start font-semibold text-muted-foreground">Description</th>
                          <th className="px-2 py-1.5 text-start font-semibold text-muted-foreground">Subinv</th>
                          <th className="px-2 py-1.5 text-end font-semibold text-muted-foreground">Total</th>
                          <th className="px-2 py-1.5 text-start font-semibold text-muted-foreground">Warehouse</th>
                        </tr>
                      </thead>
                      <tbody>
                        {records.slice(0, 50).map((r, idx) => (
                          <tr key={idx} className="border-t border-border/60">
                            <td className="px-2 py-1 font-medium">{r.code}</td>
                            <td className="px-2 py-1 text-muted-foreground max-w-[180px] truncate">{r.description}</td>
                            <td className="px-2 py-1 text-muted-foreground">{r.subinv}</td>
                            <td className="px-2 py-1 text-end tabular-nums">{r.total}</td>
                            <td className="px-2 py-1 text-muted-foreground">{r.warehouse}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {records.length > 50 && <p className="px-2 py-1.5 text-xs text-muted-foreground">... و {records.length - 50} صنف آخر</p>}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="py-6 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <div className="text-lg font-semibold">اكتمل الاستيراد</div>
              <div className="flex justify-center gap-4 text-sm">
                <span className="text-emerald-600">تم إنشاء: {result.created}</span>
                {result.failed > 0 && <span className="text-rose-600 flex items-center gap-1"><AlertCircle className="w-4 h-4" />فشل: {result.failed}</span>}
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          {!result ? (
            <>
              <Button variant="outline" onClick={close} disabled={importing}>إلغاء</Button>
              <Button onClick={run} disabled={importing || !records.length}>
                {importing ? 'جارٍ الاستيراد...' : `استيراد ${records.length || ''} صنف`}
              </Button>
            </>
          ) : (
            <Button onClick={close}>تم</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

---

## src/pages/Items.jsx
```jsx
import { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useInventoryData } from '@/hooks/useInventoryData';
import { buildBalanceMap, balanceOf, exportToExcel } from '@/lib/inventory';
import PageHeader from '@/components/PageHeader';
import ItemFormDialog from '@/components/ItemFormDialog';
import ImportItemsDialog from '@/components/ImportItemsDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Plus, Pencil, Trash2, Search, Upload, Download } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";

export default function Items() {
  const { items, issues, receipts, loading, reload } = useInventoryData();
  const [q, setQ] = useState('');
  const [sub, setSub] = useState('all');
  const [wh, setWh] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const { toast } = useToast();

  const balanceMap = useMemo(() => buildBalanceMap(items, issues, receipts), [items, issues, receipts]);
  const subinvs = useMemo(() => [...new Set(items.map((i) => i.subinv).filter(Boolean))], [items]);
  const warehouses = useMemo(() => [...new Set(items.map((i) => i.warehouse).filter(Boolean))], [items]);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return items.filter(
      (i) =>
        (wh === 'all' || i.warehouse === wh) &&
        (sub === 'all' || i.subinv === sub) &&
        (!t || [i.code, i.description, i.locator, i.subinv, i.category].some((v) => (v || '').toLowerCase().includes(t)))
    );
  }, [items, q, sub, wh]);

  const add = () => { setEditItem(null); setDialogOpen(true); };
  const edit = (it) => { setEditItem(it); setDialogOpen(true); };
  const remove = async (it) => {
    if (!confirm(`حذف الصنف ${it.code}؟ لا يمكن التراجع عن هذا الإجراء.`)) return;
    await base44.entities.Item.delete(it.id);
    toast({ title: 'تم حذف الصنف' });
    reload();
  };

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title="الأصناف"
        subtitle={`${items.length} صنف`}
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setImportOpen(true)}><Upload className="w-4 h-4 me-2" />استيراد CSV</Button>
            <Button variant="outline" onClick={() => exportToExcel('items', ['Code','Description','Locator','Subinv','Category','UOM','Warehouse','Total','Balance'], filtered.map((it) => [it.code, it.description, it.locator, it.subinv, it.category, it.uom, it.warehouse, it.total, balanceOf(it, balanceMap)]))}><Download className="w-4 h-4 me-2" />تصدير Excel</Button>
            <Button onClick={add}><Plus className="w-4 h-4 me-2" />إضافة صنف</Button>
          </div>
        }
      />
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث بالكود أو الوصف أو الموقع..." className="pr-9" />
        </div>
        <Select value={wh} onValueChange={setWh}>
          <SelectTrigger className="w-48"><SelectValue placeholder="كل المخازن" /></SelectTrigger>
          <SelectContent><SelectItem value="all">كل المخازن</SelectItem>{warehouses.map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={sub} onValueChange={setSub}>
          <SelectTrigger className="w-48"><SelectValue placeholder="كل المخازن الفرعية" /></SelectTrigger>
          <SelectContent><SelectItem value="all">كل المخازن الفرعية</SelectItem>{subinvs.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <Card className="rounded-xl border-border shadow-sm overflow-hidden">
        <Table wrapperClassName="max-h-[calc(100vh-240px)]">
          <TableHeader className={TH}>
            <TableRow>
              <TableHead className="w-28">Code</TableHead><TableHead>Description</TableHead><TableHead>Locator</TableHead>
              <TableHead>Subinv</TableHead><TableHead>Category</TableHead><TableHead className="w-20">UOM</TableHead>
              <TableHead>Warehouse</TableHead><TableHead className="text-end">Total</TableHead>
              <TableHead className="text-end">Balance</TableHead><TableHead className="w-24 text-end">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={10} className="text-center text-muted-foreground py-10">جارٍ التحميل...</TableCell></TableRow>
            ) : filtered.length === 0 ? (
              <TableRow><TableCell colSpan={10} className="text-center text-muted-foreground py-10">لا توجد أصناف</TableCell></TableRow>
            ) : filtered.map((it) => (
              <TableRow key={it.id} className="even:bg-muted/60">
                <TableCell className="font-medium text-foreground">{it.code}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{it.description}</TableCell>
                <TableCell className="text-muted-foreground">{it.locator}</TableCell>
                <TableCell className="text-muted-foreground">{it.subinv}</TableCell>
                <TableCell className="text-muted-foreground">{it.category}</TableCell>
                <TableCell className="text-muted-foreground">{it.uom}</TableCell>
                <TableCell className="text-muted-foreground">{it.warehouse}</TableCell>
                <TableCell className="text-end tabular-nums">{it.total}</TableCell>
                <TableCell className="text-end font-semibold tabular-nums text-foreground">{balanceOf(it, balanceMap)}</TableCell>
                <TableCell className="text-end">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" onClick={() => edit(it)}><Pencil className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => remove(it)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      <ItemFormDialog open={dialogOpen} onOpenChange={setDialogOpen} item={editItem} onSaved={reload} />
      <ImportItemsDialog open={importOpen} onOpenChange={setImportOpen} onDone={reload} />
    </div>
  );
}
```

## src/pages/Balances.jsx
```jsx
import { useMemo, useState } from 'react';
import { useInventoryData } from '@/hooks/useInventoryData';
import { buildBalanceMap, flowMaps, exportToExcel } from '@/lib/inventory';
import PageHeader from '@/components/PageHeader';
import BalanceCharts from '@/components/BalanceCharts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Search, FileSpreadsheet, Package, ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";

export default function Balances() {
  const { items, issues, receipts, loading } = useInventoryData();
  const [q, setQ] = useState('');
  const [sub, setSub] = useState('all');
  const [wh, setWh] = useState('all');

  const balanceMap = useMemo(() => buildBalanceMap(items, issues, receipts), [items, issues, receipts]);
  const { inMap, outMap } = useMemo(() => flowMaps(issues, receipts), [issues, receipts]);
  const subinvs = useMemo(() => [...new Set(items.map((i) => i.subinv).filter(Boolean))], [items]);
  const warehouses = useMemo(() => [...new Set(items.map((i) => i.warehouse).filter(Boolean))], [items]);

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return items
      .filter((i) => (wh === 'all' || i.warehouse === wh) && (sub === 'all' || i.subinv === sub) && (!t || [i.code, i.description, i.locator].some((v) => (v || '').toLowerCase().includes(t))))
      .map((i) => {
        const opening = Number(i.total) || 0;
        const inn = inMap[i.id] || 0;
        const out = outMap[i.id] || 0;
        return { ...i, opening, inn, out, balance: opening + inn - out };
      });
  }, [items, q, sub, wh, inMap, outMap]);

  const totals = useMemo(() => ({
    items: rows.length,
    inn: rows.reduce((s, r) => s + r.inn, 0),
    out: rows.reduce((s, r) => s + r.out, 0),
  }), [rows]);

  const exportXls = () => {
    exportToExcel('Balances',
      ['Code', 'Description', 'Locator', 'Subinv', 'Warehouse', 'UOM', 'Opening', 'In', 'Out', 'Balance'],
      rows.map((r) => [r.code, r.description, r.locator, r.subinv, r.warehouse, r.uom, r.opening, r.inn, r.out, r.balance]));
  };

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="الأرصدة" subtitle={`${rows.length} صنف`} action={<Button onClick={exportXls}><FileSpreadsheet className="w-4 h-4 me-2" />تصدير Excel</Button>} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={Package} label="عدد الأصناف" value={totals.items} tone="indigo" />
        <StatCard icon={ArrowDownToLine} label="إجمالي الوارد" value={totals.inn} tone="emerald" />
        <StatCard icon={ArrowUpFromLine} label="إجمالي المنصرف" value={totals.out} tone="rose" />
      </div>
      <BalanceCharts items={items} issues={issues} receipts={receipts} />
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث بالكود أو الوصف أو الموقع..." className="pr-9" />
        </div>
        <Select value={wh} onValueChange={setWh}>
          <SelectTrigger className="w-48"><SelectValue placeholder="كل المخازن" /></SelectTrigger>
          <SelectContent><SelectItem value="all">كل المخازن</SelectItem>{warehouses.map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={sub} onValueChange={setSub}>
          <SelectTrigger className="w-48"><SelectValue placeholder="كل المخازن الفرعية" /></SelectTrigger>
          <SelectContent><SelectItem value="all">كل المخازن الفرعية</SelectItem>{subinvs.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <Card className="rounded-xl border-border shadow-sm overflow-hidden">
        <Table wrapperClassName="max-h-[calc(100vh-300px)]">
          <TableHeader className={TH}>
            <TableRow>
              <TableHead className="w-28">Code</TableHead><TableHead>Description</TableHead><TableHead>Locator</TableHead>
              <TableHead>Subinv</TableHead><TableHead>Warehouse</TableHead><TableHead className="w-16">UOM</TableHead>
              <TableHead className="text-end">Opening</TableHead><TableHead className="text-end">In</TableHead>
              <TableHead className="text-end">Out</TableHead><TableHead className="text-end">Balance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={10} className="text-center text-muted-foreground py-10">جارٍ التحميل...</TableCell></TableRow>
            ) : rows.length === 0 ? (
              <TableRow><TableCell colSpan={10} className="text-center text-muted-foreground py-10">لا توجد أصناف</TableCell></TableRow>
            ) : rows.map((r) => (
              <TableRow key={r.id} className="even:bg-muted/60">
                <TableCell className="font-medium text-foreground">{r.code}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{r.description}</TableCell>
                <TableCell className="text-muted-foreground">{r.locator}</TableCell>
                <TableCell className="text-muted-foreground">{r.subinv}</TableCell>
                <TableCell className="text-muted-foreground">{r.warehouse}</TableCell>
                <TableCell className="text-muted-foreground">{r.uom}</TableCell>
                <TableCell className="text-end tabular-nums">{r.opening}</TableCell>
                <TableCell className="text-end tabular-nums text-emerald-600">{r.inn}</TableCell>
                <TableCell className="text-end tabular-nums text-rose-600">{r.out}</TableCell>
                <TableCell className="text-end font-semibold tabular-nums text-foreground">{r.balance}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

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
      <div>
        <div className="text-sm text-muted-foreground">{label}</div>
        <div className="text-xl font-bold text-foreground tabular-nums">{value}</div>
      </div>
    </Card>
  );
}
```

## src/pages/Issue.jsx
```jsx
import { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useInventoryData } from '@/hooks/useInventoryData';
import { buildBalanceMap, balanceOf } from '@/lib/inventory';
import PageHeader from '@/components/PageHeader';
import ItemPicker from '@/components/ItemPicker';
import PartySelect from '@/components/PartySelect';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { ArrowUpFromLine, Search, Ban } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";

export default function Issue() {
  const { items, issues, receipts, loading, reload } = useInventoryData();
  const balanceMap = useMemo(() => buildBalanceMap(items, issues, receipts), [items, issues, receipts]);
  const [sel, setSel] = useState(null);
  const [qty, setQty] = useState('');
  const [party, setParty] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const avail = sel ? balanceOf(sel, balanceMap) : 0;
  const over = sel && Number(qty) > avail;

  const movements = useMemo(() => {
    const list = issues.filter((i) => !i.is_transfer);
    const t = search.trim().toLowerCase();
    if (!t) return list;
    return list.filter((i) =>
      [i.code, i.description, i.locator, i.warehouse, i.notes, i.party, i.order_number].some((v) => (v || '').toLowerCase().includes(t)) ||
      (i.date || '').toLowerCase().includes(t)
    );
  }, [issues, search]);

  const partySuggestions = useMemo(() => {
    const map = {};
    issues.filter((i) => !i.cancelled && !i.is_transfer && i.party).forEach((i) => { map[i.party] = (map[i.party] || 0) + 1; });
    return Object.entries(map).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  }, [issues]);

  const submit = async () => {
    if (!sel) { toast({ title: 'اختر صنفاً', variant: 'destructive' }); return; }
    const q = Number(qty);
    if (!q || q <= 0) { toast({ title: 'أدخل كمية صحيحة', variant: 'destructive' }); return; }
    if (q > avail) { toast({ title: 'رصيد غير كافٍ', description: `المتاح: ${avail}`, variant: 'destructive' }); return; }
    setSaving(true);
    try {
      await base44.entities.IssueTransaction.create({
        item_id: sel.id, code: sel.code, description: sel.description, locator: sel.locator,
        warehouse: sel.warehouse, quantity: q, date: new Date().toISOString(),
        party, order_number: orderNumber, notes, is_transfer: false,
      });
      toast({ title: 'تم تسجيل الصرف' });
      setSel(null); setQty(''); setOrderNumber(''); setNotes(''); reload();
    } catch (e) {
      toast({ title: 'حدث خطأ', description: String(e.message || e), variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const cancel = async (mv) => {
    if (!confirm('إلغاء هذا الصرف واستعادة الرصيد؟')) return;
    await base44.entities.IssueTransaction.update(mv.id, { cancelled: true, cancelled_date: new Date().toISOString() });
    toast({ title: 'تم إلغاء الصرف — تم استعادة الرصيد' });
    reload();
  };

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="صرف" subtitle="تسجيل عمليات صرف المخزون" />
      <Card className="p-5 rounded-xl border-border shadow-sm">
        <div className="grid md:grid-cols-2 gap-5">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>الصنف (ابحث بالكود أو الوصف)</Label>
              <ItemPicker items={items} balanceMap={balanceMap} onSelect={setSel} />
            </div>
            {sel && (
              <div className="rounded-lg border border-border bg-muted p-3 text-sm space-y-1">
                <div className="flex justify-between"><span className="text-muted-foreground">الكود</span><span className="font-medium">{sel.code}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">الوصف</span><span className="text-end">{sel.description}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">الموقع</span><span className="font-medium">{sel.locator}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">المخزن الفرعي</span><span className="font-medium">{sel.subinv}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">المخزن</span><span className="font-medium">{sel.warehouse}</span></div>
                <div className="flex justify-between border-t border-border pt-1 mt-1"><span className="text-muted-foreground">الرصيد المتاح</span><span className="font-bold text-lg">{avail}</span></div>
              </div>
            )}
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>الكمية المصروفة</Label>
                <Input type="number" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="0" />
                {over && <p className="text-sm text-rose-600">تتجاوز المتاح ({avail})</p>}
              </div>
              <div className="space-y-1.5">
                <Label>رقم الطلب</Label>
                <Input value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="رقم الطلب" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>الجهة (صرف إلى)</Label>
              <PartySelect value={party} onChange={setParty} suggestions={partySuggestions} />
              <p className="text-xs text-muted-foreground">تُثبَّت الجهة عند كل عملية صرف؛ اختر من الأكثر استخداماً أو اكتب جهة جديدة.</p>
            </div>
            <div className="space-y-1.5">
              <Label>ملاحظات</Label>
              <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="ملاحظات اختيارية" />
            </div>
            <Button onClick={submit} disabled={saving || !sel || over} className="w-full">
              <ArrowUpFromLine className="w-4 h-4 me-2" />{saving ? 'جارٍ الحفظ...' : 'تسجيل الصرف'}
            </Button>
          </div>
        </div>
      </Card>
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-semibold">حركات الصرف</h2>
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ابحث في الحركات..." className="pr-9" />
        </div>
      </div>
      <Card className="rounded-xl border-border shadow-sm overflow-hidden">
        <Table wrapperClassName="max-h-[55vh]">
          <TableHeader className={TH}>
            <TableRow>
              <TableHead>Date</TableHead><TableHead className="w-28">Code</TableHead><TableHead>Description</TableHead>
              <TableHead>Party</TableHead><TableHead>Order No</TableHead><TableHead>Locator</TableHead><TableHead>Warehouse</TableHead>
              <TableHead className="text-end">Qty</TableHead><TableHead>Notes</TableHead><TableHead>Status</TableHead>
              <TableHead className="text-end">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={11} className="text-center text-muted-foreground py-10">جارٍ التحميل...</TableCell></TableRow>
            ) : movements.length === 0 ? (
              <TableRow><TableCell colSpan={11} className="text-center text-muted-foreground py-10">لا توجد حركات صرف</TableCell></TableRow>
            ) : movements.map((mv) => (
              <TableRow key={mv.id} className={mv.cancelled ? 'opacity-50 even:bg-muted/60' : 'even:bg-muted/60'}>
                <TableCell className="text-muted-foreground whitespace-nowrap">{mv.date ? new Date(mv.date).toLocaleString('ar') : '-'}</TableCell>
                <TableCell className="font-medium">{mv.code}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{mv.description}</TableCell>
                <TableCell className="text-muted-foreground">{mv.party || '-'}</TableCell>
                <TableCell className="text-muted-foreground">{mv.order_number || '-'}</TableCell>
                <TableCell className="text-muted-foreground">{mv.locator}</TableCell>
                <TableCell className="text-muted-foreground">{mv.warehouse}</TableCell>
                <TableCell className="text-end font-semibold text-rose-600 tabular-nums">{mv.quantity}</TableCell>
                <TableCell className="text-muted-foreground max-w-xs truncate">{mv.notes || '-'}</TableCell>
                <TableCell>{mv.cancelled ? <Badge variant="destructive">ملغي</Badge> : <Badge>ساري</Badge>}</TableCell>
                <TableCell className="text-end">
                  {!mv.cancelled && <Button variant="ghost" size="icon" onClick={() => cancel(mv)} title="إلغاء واستعادة"><Ban className="w-4 h-4 text-amber-600" /></Button>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
```

## src/pages/Receipt.jsx
```jsx
import { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useInventoryData } from '@/hooks/useInventoryData';
import { buildBalanceMap, balanceOf } from '@/lib/inventory';
import PageHeader from '@/components/PageHeader';
import ItemPicker from '@/components/ItemPicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { ArrowDownToLine, Search, Ban } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";

export default function Receipt() {
  const { items, issues, receipts, loading, reload } = useInventoryData();
  const balanceMap = useMemo(() => buildBalanceMap(items, issues, receipts), [items, issues, receipts]);
  const [sel, setSel] = useState(null);
  const [qty, setQty] = useState('');
  const [party, setParty] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const avail = sel ? balanceOf(sel, balanceMap) : 0;

  const movements = useMemo(() => {
    const list = receipts.filter((r) => !r.is_transfer);
    const t = search.trim().toLowerCase();
    if (!t) return list;
    return list.filter((r) =>
      [r.code, r.description, r.locator, r.warehouse, r.notes, r.party, r.invoice_number].some((v) => (v || '').toLowerCase().includes(t)) ||
      (r.date || '').toLowerCase().includes(t)
    );
  }, [receipts, search]);

  const submit = async () => {
    if (!sel) { toast({ title: 'اختر صنفاً', variant: 'destructive' }); return; }
    const q = Number(qty);
    if (!q || q <= 0) { toast({ title: 'أدخل كمية صحيحة', variant: 'destructive' }); return; }
    setSaving(true);
    try {
      await base44.entities.ReceiptTransaction.create({
        item_id: sel.id, code: sel.code, description: sel.description, locator: sel.locator,
        warehouse: sel.warehouse, quantity: q, date: new Date().toISOString(),
        party, invoice_number: invoiceNumber, notes, is_transfer: false,
      });
      toast({ title: 'تم تسجيل الاستلام' });
      setSel(null); setQty(''); setParty(''); setInvoiceNumber(''); setNotes(''); reload();
    } catch (e) {
      toast({ title: 'حدث خطأ', description: String(e.message || e), variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const cancel = async (mv) => {
    if (!confirm('إلغاء هذا الاستلام واستعادة الرصيد؟')) return;
    await base44.entities.ReceiptTransaction.update(mv.id, { cancelled: true, cancelled_date: new Date().toISOString() });
    toast({ title: 'تم إلغاء الاستلام — تم استعادة الرصيد' });
    reload();
  };

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="استلام" subtitle="تسجيل عمليات استلام المخزون" />
      <Card className="p-5 rounded-xl border-border shadow-sm">
        <div className="grid md:grid-cols-2 gap-5">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>الصنف (ابحث بالكود أو الوصف)</Label>
              <ItemPicker items={items} balanceMap={balanceMap} onSelect={setSel} />
            </div>
            {sel && (
              <div className="rounded-lg border border-border bg-muted p-3 text-sm space-y-1">
                <div className="flex justify-between"><span className="text-muted-foreground">الكود</span><span className="font-medium">{sel.code}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">الوصف</span><span className="text-end">{sel.description}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">الموقع</span><span className="font-medium">{sel.locator}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">المخزن الفرعي</span><span className="font-medium">{sel.subinv}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">المخزن</span><span className="font-medium">{sel.warehouse}</span></div>
                <div className="flex justify-between border-t border-border pt-1 mt-1"><span className="text-muted-foreground">الرصيد الحالي</span><span className="font-bold text-lg">{avail}</span></div>
              </div>
            )}
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>الكمية المستلمة</Label>
                <Input type="number" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="0" />
              </div>
              <div className="space-y-1.5">
                <Label>رقم الفاتورة</Label>
                <Input value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} placeholder="رقم الفاتورة" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>الجهة (استلام من)</Label>
              <Input value={party} onChange={(e) => setParty(e.target.value)} placeholder="الجهة المورّدة" />
            </div>
            <div className="space-y-1.5">
              <Label>ملاحظات</Label>
              <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="ملاحظات اختيارية" />
            </div>
            <Button onClick={submit} disabled={saving || !sel} className="w-full">
              <ArrowDownToLine className="w-4 h-4 me-2" />{saving ? 'جارٍ الحفظ...' : 'تسجيل الاستلام'}
            </Button>
          </div>
        </div>
      </Card>
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-semibold">حركات الاستلام</h2>
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ابحث في الحركات..." className="pr-9" />
        </div>
      </div>
      <Card className="rounded-xl border-border shadow-sm overflow-hidden">
        <Table wrapperClassName="max-h-[55vh]">
          <TableHeader className={TH}>
            <TableRow>
              <TableHead>Date</TableHead><TableHead className="w-28">Code</TableHead><TableHead>Description</TableHead>
              <TableHead>Party</TableHead><TableHead>Invoice No</TableHead><TableHead>Locator</TableHead><TableHead>Warehouse</TableHead>
              <TableHead className="text-end">Qty</TableHead><TableHead>Notes</TableHead><TableHead>Status</TableHead>
              <TableHead className="text-end">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={11} className="text-center text-muted-foreground py-10">جارٍ التحميل...</TableCell></TableRow>
            ) : movements.length === 0 ? (
              <TableRow><TableCell colSpan={11} className="text-center text-muted-foreground py-10">لا توجد حركات استلام</TableCell></TableRow>
            ) : movements.map((mv) => (
              <TableRow key={mv.id} className={mv.cancelled ? 'opacity-50 even:bg-muted/60' : 'even:bg-muted/60'}>
                <TableCell className="text-muted-foreground whitespace-nowrap">{mv.date ? new Date(mv.date).toLocaleString('ar') : '-'}</TableCell>
                <TableCell className="font-medium">{mv.code}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{mv.description}</TableCell>
                <TableCell className="text-muted-foreground">{mv.party || '-'}</TableCell>
                <TableCell className="text-muted-foreground">{mv.invoice_number || '-'}</TableCell>
                <TableCell className="text-muted-foreground">{mv.locator}</TableCell>
                <TableCell className="text-muted-foreground">{mv.warehouse}</TableCell>
                <TableCell className="text-end font-semibold text-emerald-600 tabular-nums">{mv.quantity}</TableCell>
                <TableCell className="text-muted-foreground max-w-xs truncate">{mv.notes || '-'}</TableCell>
                <TableCell>{mv.cancelled ? <Badge variant="destructive">ملغي</Badge> : <Badge>ساري</Badge>}</TableCell>
                <TableCell className="text-end">
                  {!mv.cancelled && <Button variant="ghost" size="icon" onClick={() => cancel(mv)} title="إلغاء واستعادة"><Ban className="w-4 h-4 text-amber-600" /></Button>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
```

## src/pages/Transfer.jsx
```jsx
import { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useInventoryData } from '@/hooks/useInventoryData';
import { buildBalanceMap, balanceOf } from '@/lib/inventory';
import PageHeader from '@/components/PageHeader';
import ItemPicker from '@/components/ItemPicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Replace, Ban } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";
const SUBINVS = ['Zone 1', 'Zone 2', 'Zone 3', 'Zone 4', 'الساحة'];

export default function Transfer() {
  const { items, issues, receipts, transfers, loading, reload } = useInventoryData();
  const balanceMap = useMemo(() => buildBalanceMap(items, issues, receipts), [items, issues, receipts]);
  const [sel, setSel] = useState(null);
  const [toLocator, setToLocator] = useState('');
  const [toSubinv, setToSubinv] = useState('Zone 1');
  const [qty, setQty] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const avail = sel ? balanceOf(sel, balanceMap) : 0;
  const over = sel && Number(qty) > avail;

  const submit = async () => {
    if (!sel) { toast({ title: 'اختر صنفاً للتحويل', variant: 'destructive' }); return; }
    const q = Number(qty);
    if (!q || q <= 0) { toast({ title: 'أدخل كمية صحيحة', variant: 'destructive' }); return; }
    if (q > avail) { toast({ title: 'رصيد غير كافٍ', description: `المتاح: ${avail}`, variant: 'destructive' }); return; }
    if (!toLocator.trim() || !toSubinv.trim()) { toast({ title: 'أدخل الموقع والمخزن الفرعي للوجهة', variant: 'destructive' }); return; }
    setSaving(true);
    try {
      let dest = items.find((i) => i.code === sel.code && i.locator === toLocator.trim() && i.subinv === toSubinv);
      if (!dest) {
        dest = await base44.entities.Item.create({
          code: sel.code, description: sel.description, locator: toLocator.trim(),
          subinv: toSubinv, category: sel.category, uom: sel.uom, warehouse: 'SK02', total: 0,
        });
      }
      const now = new Date().toISOString();
      const tr = await base44.entities.TransferTransaction.create({
        item_id: sel.id, dest_item_id: dest.id, code: sel.code, description: sel.description,
        from_locator: sel.locator, to_locator: toLocator.trim(), from_warehouse: sel.subinv,
        to_warehouse: toSubinv, quantity: q, date: now, notes,
      });
      await base44.entities.IssueTransaction.create({
        item_id: sel.id, code: sel.code, description: sel.description, locator: sel.locator,
        warehouse: 'SK02', quantity: q, date: now, notes: `تحويل -> ${toLocator.trim()} / ${toSubinv}`,
        is_transfer: true, transfer_id: tr.id,
      });
      await base44.entities.ReceiptTransaction.create({
        item_id: dest.id, code: sel.code, description: sel.description, locator: toLocator.trim(),
        warehouse: 'SK02', quantity: q, date: now, notes: `تحويل من ${sel.locator} / ${sel.subinv}`,
        is_transfer: true, transfer_id: tr.id,
      });
      toast({ title: 'تم التحويل بنجاح' });
      setSel(null); setQty(''); setToLocator(''); setNotes(''); reload();
    } catch (e) {
      toast({ title: 'حدث خطأ', description: String(e.message || e), variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const cancel = async (tr) => {
    if (!confirm('إلغاء هذا التحويل واستعادة الرصيد في الطرفين؟')) return;
    const now = new Date().toISOString();
    await base44.entities.TransferTransaction.update(tr.id, { cancelled: true, cancelled_date: now });
    const linkedIssues = issues.filter((i) => i.transfer_id === tr.id);
    const linkedReceipts = receipts.filter((r) => r.transfer_id === tr.id);
    for (const i of linkedIssues) await base44.entities.IssueTransaction.update(i.id, { cancelled: true, cancelled_date: now });
    for (const r of linkedReceipts) await base44.entities.ReceiptTransaction.update(r.id, { cancelled: true, cancelled_date: now });
    toast({ title: 'تم إلغاء التحويل — تم استعادة الأرصدة' });
    reload();
  };

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="تحويل" subtitle="نقل صنف من مخزن فرعي إلى آخر داخل المخزن SK02" />
      <Card className="p-5 rounded-xl border-border shadow-sm">
        <div className="grid md:grid-cols-2 gap-5">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>الصنف المراد تحويله (ابحث بالكود أو الوصف)</Label>
              <ItemPicker items={items} balanceMap={balanceMap} onSelect={setSel} />
            </div>
            {sel && (
              <div className="rounded-lg border border-border bg-muted p-3 text-sm space-y-1">
                <div className="flex justify-between"><span className="text-muted-foreground">الكود</span><span className="font-medium">{sel.code}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">الوصف</span><span className="text-end">{sel.description}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">من الموقع</span><span className="font-medium">{sel.locator}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">من المخزن الفرعي</span><span className="font-medium">{sel.subinv}</span></div>
                <div className="flex justify-between border-t border-border pt-1 mt-1"><span className="text-muted-foreground">الرصيد المتاح</span><span className="font-bold text-lg">{avail}</span></div>
              </div>
            )}
          </div>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>الموقع الوجهة</Label>
              <Input value={toLocator} onChange={(e) => setToLocator(e.target.value)} placeholder="مثال: A08-R01-C02-08.02.01" />
            </div>
            <div className="space-y-1.5">
              <Label>المخزن الفرعي الوجهة</Label>
              <Select value={toSubinv} onValueChange={setToSubinv}>
                <SelectTrigger><SelectValue placeholder="المخزن الفرعي" /></SelectTrigger>
                <SelectContent>{SUBINVS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>الكمية المحوّلة</Label>
              <Input type="number" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="0" />
              {over && <p className="text-sm text-rose-600">الكمية تتجاوز الرصيد المتاح ({avail})</p>}
            </div>
            <div className="space-y-1.5">
              <Label>ملاحظات</Label>
              <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="ملاحظات اختيارية" />
            </div>
            <Button onClick={submit} disabled={saving || !sel || over} className="w-full">
              <Replace className="w-4 h-4 me-2" />{saving ? 'جارٍ الحفظ...' : 'تحويل'}
            </Button>
          </div>
        </div>
      </Card>
      <h2 className="text-lg font-semibold">سجل التحويلات</h2>
      <Card className="rounded-xl border-border shadow-sm overflow-hidden">
        <Table wrapperClassName="max-h-[55vh]">
          <TableHeader className={TH}>
            <TableRow>
              <TableHead>Date</TableHead><TableHead className="w-28">Code</TableHead><TableHead>Description</TableHead>
              <TableHead>From</TableHead><TableHead>To</TableHead><TableHead className="text-end">Qty</TableHead>
              <TableHead>Notes</TableHead><TableHead>Status</TableHead><TableHead className="text-end">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={9} className="text-center text-muted-foreground py-10">جارٍ التحميل...</TableCell></TableRow>
            ) : transfers.length === 0 ? (
              <TableRow><TableCell colSpan={9} className="text-center text-muted-foreground py-10">لا توجد تحويلات بعد</TableCell></TableRow>
            ) : transfers.map((tr) => (
              <TableRow key={tr.id} className={tr.cancelled ? 'opacity-50 even:bg-muted/60' : 'even:bg-muted/60'}>
                <TableCell className="text-muted-foreground whitespace-nowrap">{tr.date ? new Date(tr.date).toLocaleString('ar') : '-'}</TableCell>
                <TableCell className="font-medium">{tr.code}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{tr.description}</TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap">{tr.from_locator} / {tr.from_warehouse}</TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap">{tr.to_locator} / {tr.to_warehouse}</TableCell>
                <TableCell className="text-end font-semibold tabular-nums">{tr.quantity}</TableCell>
                <TableCell className="text-muted-foreground max-w-xs truncate">{tr.notes || '-'}</TableCell>
                <TableCell>{tr.cancelled ? <Badge variant="destructive">ملغي</Badge> : <Badge>ساري</Badge>}</TableCell>
                <TableCell className="text-end">
                  {!tr.cancelled && <Button variant="ghost" size="icon" onClick={() => cancel(tr)} title="إلغاء واستعادة"><Ban className="w-4 h-4 text-amber-600" /></Button>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
```

---

## src/pages/Login.jsx
```jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn, Mail, Lock, Loader2 } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";
import { safeReturnTo } from "@/lib/authReturnTo";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const returnTo = safeReturnTo();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await base44.auth.loginViaEmailPassword(email, password);
      window.location.href = returnTo;
    } catch (err) {
      setError(err.message || "Invalid email or password");
    } finally { setLoading(false); }
  };

  const handleGoogle = () => base44.auth.loginWithProvider("google", returnTo);

  return (
    <AuthLayout icon={LogIn} title="Welcome back" subtitle="Log in to your account"
      footer={<>Don't have an account?{" "}
        <Link to={"/register" + (returnTo !== "/" ? "?returnTo=" + encodeURIComponent(returnTo) : "")} className="text-primary font-medium hover:underline">Create one</Link></>}>
      <Button variant="outline" className="w-full h-12 text-sm font-medium mb-6" onClick={handleGoogle}>
        <GoogleIcon className="w-5 h-5 mr-2" />Continue with Google
      </Button>
      <div className="relative mb-6">
        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
        <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-3 text-muted-foreground">or</span></div>
      </div>
      {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input id="email" type="email" autoComplete="email" autoFocus placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-10 h-12" required />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link to="/forgot-password" className="text-xs text-primary hover:underline">Forgot password?</Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input id="password" type="password" autoComplete="current-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-10 h-12" required />
          </div>
        </div>
        <Button type="submit" className="w-full h-12 font-medium" disabled={loading}>
          {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Logging in...</> : "Log in"}
        </Button>
      </form>
    </AuthLayout>
  );
}
```

## src/pages/Register.jsx
```jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserPlus, Mail, Lock, Loader2 } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";
import { toast } from "@/components/ui/use-toast";
import { safeReturnTo } from "@/lib/authReturnTo";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const [otpCode, setOtpCode] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) { setError("Passwords do not match"); return; }
    setLoading(true);
    try { await base44.auth.register({ email, password }); setShowOtp(true); }
    catch (err) { setError(err.message || "Registration failed"); }
    finally { setLoading(false); }
  };

  const handleVerify = async () => {
    setError("");
    setLoading(true);
    try {
      const result = await base44.auth.verifyOtp({ email, otpCode });
      if (result?.access_token) base44.auth.setToken(result.access_token);
      window.location.href = safeReturnTo();
    } catch (err) { setError(err.message || "Invalid verification code"); }
    finally { setLoading(false); }
  };

  const handleResend = async () => {
    setError("");
    try {
      await base44.auth.resendOtp(email);
      toast({ title: "Code sent", description: "Check your email for the new code." });
    } catch (err) { setError(err.message || "Failed to resend code"); }
  };

  const handleGoogle = () => base44.auth.loginWithProvider("google", safeReturnTo());

  if (showOtp) {
    return (
      <AuthLayout icon={Mail} title="Verify your email" subtitle={`We sent a code to ${email}`}>
        {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}
        <div className="flex justify-center mb-6">
          <InputOTP maxLength={6} value={otpCode} onChange={setOtpCode} autoFocus autoComplete="one-time-code">
            <InputOTPGroup>
              {[0,1,2,3,4,5].map((i) => <InputOTPSlot key={i} index={i} />)}
            </InputOTPGroup>
          </InputOTP>
        </div>
        <Button className="w-full h-12 font-medium" onClick={handleVerify} disabled={loading || otpCode.length < 6}>
          {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Verifying...</> : "Verify"}
        </Button>
        <p className="text-center text-sm text-muted-foreground mt-4">
          Didn't receive the code?{" "}
          <button onClick={handleResend} className="text-primary font-medium hover:underline">Resend</button>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout icon={UserPlus} title="Create your account" subtitle="Sign up to get started"
      footer={<>Already have an account?{" "}
        <Link to={"/login" + (safeReturnTo() !== "/" ? "?returnTo=" + encodeURIComponent(safeReturnTo()) : "")} className="text-primary font-medium hover:underline">Log in</Link></>}>
      <Button variant="outline" className="w-full h-12 text-sm font-medium mb-6" onClick={handleGoogle}>
        <GoogleIcon className="w-5 h-5 mr-2" />Continue with Google
      </Button>
      <div className="relative mb-6">
        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
        <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-3 text-muted-foreground">or</span></div>
      </div>
      {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input id="email" type="email" autoComplete="email" autoFocus placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-10 h-12" required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input id="password" type="password" autoComplete="new-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-10 h-12" required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm">Confirm Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input id="confirm" type="password" autoComplete="new-password" placeholder="••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="pl-10 h-12" required />
          </div>
        </div>
        <Button type="submit" className="w-full h-12 font-medium" disabled={loading}>
          {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating account...</> : "Create account"}
        </Button>
      </form>
    </AuthLayout>
  );
}
```

## src/pages/ForgotPassword.jsx
```jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, ArrowLeft, Loader2 } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try { await base44.auth.resetPasswordRequest(email); }
    catch {}
    finally { setLoading(false); setSent(true); }
  };

  return (
    <AuthLayout icon={Mail} title="Reset password" subtitle="We'll send you a link to reset it"
      footer={<Link to="/login" className="text-primary font-medium hover:underline"><ArrowLeft className="w-3 h-3 inline mr-1" />Back to log in</Link>}>
      {sent ? (
        <p className="text-sm text-foreground text-center">
          If an account exists with that email, you'll receive a password reset link shortly.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
              <Input id="email" type="email" autoComplete="email" autoFocus placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-10 h-12" required />
            </div>
          </div>
          <Button type="submit" className="w-full h-12 font-medium" disabled={loading}>
            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Sending...</> : "Send reset link"}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
```

## src/pages/ResetPassword.jsx
```jsx
import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Loader2, AlertTriangle } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const resetToken = searchParams.get("token");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (newPassword !== confirmPassword) { setError("Passwords do not match"); return; }
    setLoading(true);
    try {
      await base44.auth.resetPassword({ resetToken, newPassword });
      window.location.href = "/login";
    } catch (err) { setError(err.message || "Failed to reset password"); }
    finally { setLoading(false); }
  };

  if (!resetToken) {
    return (
      <AuthLayout icon={AlertTriangle} title="Invalid reset link" subtitle="This password reset link is missing or invalid"
        footer={<Link to="/forgot-password" className="text-primary font-medium hover:underline">Request a new link</Link>}>
        <p className="text-sm text-foreground text-center">
          The link you used appears to be incomplete. Please request a new password reset email.
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout icon={Lock} title="New password" subtitle="Enter your new password below">
      {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="password">New Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input id="password" type="password" autoComplete="new-password" autoFocus placeholder="••••••••" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="pl-10 h-12" required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm">Confirm Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input id="confirm" type="password" autoComplete="new-password" placeholder="••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="pl-10 h-12" required />
          </div>
        </div>
        <Button type="submit" className="w-full h-12 font-medium" disabled={loading}>
          {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Resetting...</> : "Reset password"}
        </Button>
      </form>
    </AuthLayout>
  );
}
```

## src/pages/OAuthConsent.jsx
```jsx
import React, { useEffect, useState } from "react";
import { appParams } from "@/lib/app-params";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Loader2 } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";

export default function OAuthConsent() {
  const ctx = new URLSearchParams(window.location.search).get("ctx");
  const [info, setInfo] = useState(null);
  const [checking, setChecking] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [decided, setDecided] = useState("");
  const [error, setError] = useState("");
  const [reconnect, setReconnect] = useState("");

  useEffect(() => {
    (async () => {
      let redirecting = false;
      try {
        if (!ctx) { setError("This authorization link is invalid or has expired."); return; }
        const infoHeaders = {};
        if (appParams.token) infoHeaders.Authorization = "Bearer " + appParams.token;
        const res = await fetch(`/api/apps/${appParams.appId}/mcp/consent-info?handle=${encodeURIComponent(ctx)}`, { credentials: "include", headers: infoHeaders });
        if (!res.ok) { setError("This authorization link is invalid or has expired."); return; }
        const data = await res.json();
        if (!data.authenticated) {
          const returnTo = window.location.pathname + "?ctx=" + encodeURIComponent(ctx);
          const encoded = encodeURIComponent(returnTo);
          redirecting = true;
          window.location.href = (data.login_path || "/login") + "?returnTo=" + encoded + "&from_url=" + encoded;
          return;
        }
        setInfo(data);
      } catch (e) { setError("Could not load this authorization request. Please try again."); }
      finally { if (!redirecting) setChecking(false); }
    })();
  }, [ctx]);

  const respond = async (action) => {
    setSubmitting(true);
    setError("");
    try {
      const headers = { "Content-Type": "application/json" };
      if (appParams.token) headers.Authorization = "Bearer " + appParams.token;
      const res = await fetch(`/api/apps/${appParams.appId}/mcp/authorize-grant`, {
        method: "POST", credentials: "include", headers, body: JSON.stringify({ ctx, action }),
      });
      if (!res.ok) {
        if (res.status === 401) {
          const returnTo = window.location.pathname + "?ctx=" + encodeURIComponent(ctx);
          const encoded = encodeURIComponent(returnTo);
          window.location.href = ((info && info.login_path) || "/login") + "?returnTo=" + encoded + "&from_url=" + encoded;
          return;
        }
        if ([400, 403, 404, 409].includes(res.status)) {
          let detail = "";
          try { detail = (await res.json()).detail; } catch (_) {}
          setReconnect(detail || "This authorization can no longer be completed. Reconnect from your AI client to try again.");
          setSubmitting(false);
          return;
        }
        throw new Error("Could not complete authorization. Please try again.");
      }
      const data = await res.json();
      window.location.href = data.redirect_url;
      if (!/^https?:/i.test(data.redirect_url)) { setDecided(action); setSubmitting(false); }
    } catch (e) { setError(e.message); setSubmitting(false); }
  };

  if (checking) {
    return (
      <AuthLayout icon={ShieldCheck} title="Authorize access">
        <div className="flex items-center justify-center py-6 text-muted-foreground">
          <Loader2 className="w-5 h-5 mr-2 animate-spin" aria-hidden="true" />Loading…
        </div>
      </AuthLayout>
    );
  }

  const client = (info && info.client_name) || "An AI client";
  const appName = (info && info.app_name) || "this app";

  if (decided) {
    return (<AuthLayout icon={ShieldCheck} title={decided === "approve" ? "Access granted" : "Access denied"} subtitle={`You can return to ${client} and close this window.`} />);
  }
  if (reconnect) {
    return (<AuthLayout icon={ShieldCheck} title="Reconnect required"><div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{reconnect}</div></AuthLayout>);
  }
  if (error && !info) {
    return (<AuthLayout icon={ShieldCheck} title="Authorize access"><div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div></AuthLayout>);
  }

  const tools = Array.isArray(info.tools) ? info.tools : [];

  return (
    <AuthLayout icon={ShieldCheck} title="Authorize access" subtitle={`${client} wants to access ${appName} on your behalf`}>
      {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}
      <p className="text-sm font-medium text-foreground mb-2">{tools.length ? `It will be able to use these tools in ${appName}:` : "No tools requested"}</p>
      {tools.length > 0 && (
        <ul className="space-y-2 text-sm mb-6">
          {tools.map((tool) => (
            <li key={tool.name} className="flex flex-col">
              <span className="text-foreground font-medium">{tool.title || tool.name}</span>
              {tool.description && <span className="text-muted-foreground">{tool.description}</span>}
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-3">
        <Button variant="outline" className="flex-1 h-12 font-medium" disabled={submitting} onClick={() => respond("deny")}>Deny</Button>
        <Button className="flex-1 h-12 font-medium" disabled={submitting} onClick={() => respond("approve")}>
          {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}Approve
        </Button>
      </div>
    </AuthLayout>
  );
}
```

---

> **مكوّنات shadcn/ui** (`src/components/ui/*`: button, input, label, card, table, badge, select, dialog, toast, toaster, use-toast، input-otp، إلخ) مكوّنات معيارية من Radix UI + Tailwind لم تُضمّن هنا. كل ما يُستورد في الأكواد أعلاه موجود في `src/components/ui/<name>.jsx`.