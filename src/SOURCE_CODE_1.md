# الكود المصدري الكامل — الجزء 1/3 (الإعدادات + الدخول + المكتبات + الـ Hooks + المكوّنات)

ملف موثّق يجمع كامل أكواد التطبيق. هذا الجزء 1 من 3. الأجزاء:
- الجزء 1: الإعدادات + نقطة الدخول + المكتبات + الـ Hooks + المكوّنات (هذا الملف).
- الجزء 2: الصفحات (Items, Balances, Issue, Receipt, Transfer, WarehouseTransfer, Profile, Users) — في `src/SOURCE_CODE_2.md`.
- الجزء 3: صفحات المصادقة + الكيانات + الدالة الخلفية — في `src/SOURCE_CODE_3.md`.

مكوّنات shadcn/ui القياسية (src/components/ui/*) مقدّمة من المنصة ولم تُضمّن (تُستخدم عبر @/components/ui/...).

---

## index.html
```html
<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="https://base44.com/logo_v2.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="manifest" href="/manifest.json" />
    <title>SKM-ERB</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

## package.json
```json
{
  "name": "base44-app",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint . --quiet",
    "lint:fix": "eslint . --fix",
    "typecheck": "tsc -p ./jsconfig.json",
    "preview": "vite preview"
  },
  "dependencies": {
    "@base44/sdk": "^0.8.44",
    "@base44/vite-plugin": "^1.0.33",
    "@hello-pangea/dnd": "^17.0.0",
    "@hookform/resolvers": "^4.1.2",
    "@radix-ui/react-accordion": "^1.2.3",
    "@radix-ui/react-alert-dialog": "^1.1.6",
    "@radix-ui/react-aspect-ratio": "^1.1.2",
    "@radix-ui/react-avatar": "^1.1.3",
    "@radix-ui/react-checkbox": "^1.1.4",
    "@radix-ui/react-collapsible": "^1.1.3",
    "@radix-ui/react-context-menu": "^2.2.6",
    "@radix-ui/react-dialog": "^1.1.6",
    "@radix-ui/react-dropdown-menu": "^2.1.6",
    "@radix-ui/react-hover-card": "^1.1.6",
    "@radix-ui/react-label": "^2.1.2",
    "@radix-ui/react-menubar": "^1.1.6",
    "@radix-ui/react-navigation-menu": "^1.2.5",
    "@radix-ui/react-popover": "^1.1.6",
    "@radix-ui/react-progress": "^1.1.2",
    "@radix-ui/react-radio-group": "^1.2.3",
    "@radix-ui/react-scroll-area": "^1.2.3",
    "@radix-ui/react-select": "^2.1.6",
    "@radix-ui/react-separator": "^1.1.2",
    "@radix-ui/react-slider": "^1.2.3",
    "@radix-ui/react-slot": "^1.1.2",
    "@radix-ui/react-switch": "^1.1.3",
    "@radix-ui/react-tabs": "^1.1.3",
    "@radix-ui/react-toast": "^1.2.2",
    "@radix-ui/react-toggle": "^1.1.2",
    "@radix-ui/react-toggle-group": "^1.1.2",
    "@radix-ui/react-tooltip": "^1.1.8",
    "@stripe/react-stripe-js": "^3.0.0",
    "@stripe/stripe-js": "^5.2.0",
    "@tanstack/react-query": "^5.84.1",
    "canvas-confetti": "^1.9.4",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "cmdk": "^1.0.0",
    "date-fns": "^3.6.0",
    "embla-carousel-react": "^8.5.2",
    "framer-motion": "^11.16.4",
    "html2canvas": "^1.4.1",
    "input-otp": "^1.4.2",
    "jspdf": "^4.2.1",
    "lodash": "^4.17.21",
    "lucide-react": "^0.475.0",
    "moment": "^2.30.1",
    "next-themes": "^0.4.4",
    "react": "^18.2.0",
    "react-day-picker": "^8.10.1",
    "react-dom": "^18.2.0",
    "react-hook-form": "^7.54.2",
    "react-hot-toast": "^2.6.0",
    "react-leaflet": "^4.2.1",
    "react-markdown": "^9.0.1",
    "react-quill-new": "^3.8.3",
    "react-resizable-panels": "^2.1.7",
    "react-router-dom": "^6.26.0",
    "recharts": "^2.15.4",
    "sonner": "^2.0.1",
    "tailwind-merge": "^3.0.2",
    "tailwindcss-animate": "^1.0.7",
    "three": "^0.171.0",
    "vaul": "^1.1.2",
    "zod": "^3.24.2"
  },
  "devDependencies": {
    "@eslint/js": "^9.19.0",
    "@types/node": "^22.13.5",
    "@types/react": "^18.2.66",
    "@types/react-dom": "^18.2.22",
    "@vitejs/plugin-react": "^4.3.4",
    "autoprefixer": "^10.4.20",
    "baseline-browser-mapping": "^2.8.32",
    "eslint": "^9.19.0",
    "eslint-plugin-react": "^7.37.4",
    "eslint-plugin-react-hooks": "^5.0.0",
    "eslint-plugin-react-refresh": "^0.4.18",
    "eslint-plugin-unused-imports": "^4.3.0",
    "globals": "^15.14.0",
    "postcss": "^8.5.3",
    "tailwindcss": "^3.4.17",
    "typescript": "^5.8.2",
    "vite": "^6.1.0"
  }
}
```

## vite.config.js
```javascript
import base44 from "@base44/vite-plugin"
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    base44({
      legacySDKImports: process.env.BASE44_LEGACY_SDK_IMPORTS === 'true',
      hmrNotifier: true,
      navigationNotifier: true,
      analyticsTracker: true,
      visualEditAgent: true
    }),
    react(),
  ]
});
```

## tailwind.config.js
```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
  	extend: {
  		opacity: Object.fromEntries(Array.from({ length: 101 }, (_, i) => [i, `${i / 100}`])),
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		colors: {
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: { DEFAULT: 'hsl(var(--card))', foreground: 'hsl(var(--card-foreground))' },
  			popover: { DEFAULT: 'hsl(var(--popover))', foreground: 'hsl(var(--popover-foreground))' },
  			primary: { DEFAULT: 'hsl(var(--primary))', foreground: 'hsl(var(--primary-foreground))' },
  			secondary: { DEFAULT: 'hsl(var(--secondary))', foreground: 'hsl(var(--secondary-foreground))' },
  			muted: { DEFAULT: 'hsl(var(--muted))', foreground: 'hsl(var(--muted-foreground))' },
  			accent: { DEFAULT: 'hsl(var(--accent))', foreground: 'hsl(var(--accent-foreground))' },
  			destructive: { DEFAULT: 'hsl(var(--destructive))', foreground: 'hsl(var(--destructive-foreground))' },
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))', '2': 'hsl(var(--chart-2))', '3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))', '5': 'hsl(var(--chart-5))'
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))', foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))', 'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))', 'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))', ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
  		fontFamily: {
  			heading: ['var(--font-heading)'], body: ['var(--font-body)'],
  			display: ['var(--font-display)'], mono: ['var(--font-mono)']
  		},
  		keyframes: {
  			'accordion-down': { from: { height: '0' }, to: { height: 'var(--radix-accordion-content-height)' } },
  			'accordion-up': { from: { height: 'var(--radix-accordion-content-height)' }, to: { height: '0' } }
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out'
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
}
```

## src/index.css
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 0 0% 3.9%;
    --card: 0 0% 100%;
    --card-foreground: 0 0% 3.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 0 0% 3.9%;
    --primary: 243 75% 59%;
    --primary-foreground: 0 0% 100%;
    --secondary: 0 0% 96.1%;
    --secondary-foreground: 0 0% 9%;
    --muted: 0 0% 96.1%;
    --muted-foreground: 0 0% 45.1%;
    --accent: 0 0% 96.1%;
    --accent-foreground: 0 0% 9%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 0 0% 98%;
    --border: 0 0% 89.8%;
    --input: 0 0% 89.8%;
    --ring: 243 75% 59%;
    --chart-1: 12 76% 61%;
    --chart-2: 173 58% 39%;
    --chart-3: 197 37% 24%;
    --chart-4: 43 74% 66%;
    --chart-5: 27 87% 67%;
    --radius: 0.5rem;
    --font-heading: ui-sans-serif, system-ui, sans-serif;
    --font-body: ui-sans-serif, system-ui, sans-serif;
    --font-display: ui-sans-serif, system-ui, sans-serif;
    --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
    --sidebar-background: 0 0% 98%;
    --sidebar-foreground: 240 5.3% 26.1%;
    --sidebar-primary: 240 5.9% 10%;
    --sidebar-primary-foreground: 0 0% 98%;
    --sidebar-accent: 240 4.8% 95.9%;
    --sidebar-accent-foreground: 240 5.9% 10%;
    --sidebar-border: 220 13% 91%;
    --sidebar-ring: 217.2 91.2% 59.8%;
  }

  .dark {
    --background: 0 0% 3.9%;
    --foreground: 0 0% 98%;
    --card: 0 0% 3.9%;
    --card-foreground: 0 0% 98%;
    --popover: 0 0% 3.9%;
    --popover-foreground: 0 0% 98%;
    --primary: 243 75% 68%;
    --primary-foreground: 0 0% 100%;
    --secondary: 0 0% 14.9%;
    --secondary-foreground: 0 0% 98%;
    --muted: 0 0% 14.9%;
    --muted-foreground: 0 0% 63.9%;
    --accent: 0 0% 14.9%;
    --accent-foreground: 0 0% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 0 0% 98%;
    --border: 0 0% 14.9%;
    --input: 0 0% 14.9%;
    --ring: 243 75% 68%;
    --chart-1: 220 70% 50%;
    --chart-2: 160 60% 45%;
    --chart-3: 30 80% 55%;
    --chart-4: 280 65% 60%;
    --chart-5: 340 75% 55%;
    --sidebar-background: 240 5.9% 10%;
    --sidebar-foreground: 240 4.8% 95.9%;
    --sidebar-primary: 224.3 76.3% 48%;
    --sidebar-primary-foreground: 0 0% 100%;
    --sidebar-accent: 240 3.7% 15.9%;
    --sidebar-accent-foreground: 240 4.8% 95.9%;
    --sidebar-border: 240 3.7% 15.9%;
    --sidebar-ring: 217.2 91.2% 59.8%;
  }
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground font-body;
  }
}
```

## src/main.jsx
```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)
```

## src/App.jsx
```jsx
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import ThemeProvider from '@/components/ThemeProvider';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from '@/components/ProtectedRoute';
import Layout from '@/components/Layout';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import Items from '@/pages/Items';
import Balances from '@/pages/Balances';
import Issue from '@/pages/Issue';
import Receipt from '@/pages/Receipt';
import Transfer from '@/pages/Transfer';
import WarehouseTransfer from '@/pages/WarehouseTransfer';
import Profile from '@/pages/Profile';
import Users from '@/pages/Users';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/items" replace />} />
          <Route path="/items" element={<Items />} />
          <Route path="/balances" element={<Balances />} />
          <Route path="/issue" element={<Issue />} />
          <Route path="/receipt" element={<Receipt />} />
          <Route path="/transfer" element={<Transfer />} />
          <Route path="/warehouse-transfer" element={<WarehouseTransfer />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/users" element={<Users />} />
        </Route>
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
      </ThemeProvider>
    </AuthProvider>
  )
}

export default App
```

## src/api/base44Client.js
```javascript
import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';

const { appId, token, functionsVersion, appBaseUrl } = appParams;

export const base44 = createClient({
  appId,
  token,
  functionsVersion,
  serverUrl: '',
  requiresAuth: false,
  appBaseUrl
});
```

## src/lib/app-params.js
```javascript
const isNode = typeof window === 'undefined';
const windowObj = isNode ? { localStorage: new Map() } : window;
const storage = windowObj.localStorage;

const toSnakeCase = (str) => str.replace(/([A-Z])/g, '_$1').toLowerCase();

const getAppParamValue = (paramName, { defaultValue = undefined, removeFromUrl = false } = {}) => {
	if (isNode) return defaultValue;
	const storageKey = `base44_${toSnakeCase(paramName)}`;
	const urlParams = new URLSearchParams(window.location.search);
	const searchParam = urlParams.get(paramName);
	if (removeFromUrl) {
		urlParams.delete(paramName);
		const newUrl = `${window.location.pathname}${urlParams.toString() ? `?${urlParams.toString()}` : ""}${window.location.hash}`;
		window.history.replaceState({}, document.title, newUrl);
	}
	if (searchParam) { storage.setItem(storageKey, searchParam); return searchParam; }
	if (defaultValue) { storage.setItem(storageKey, defaultValue); return defaultValue; }
	const storedValue = storage.getItem(storageKey);
	if (storedValue) return storedValue;
	return null;
}

const getAppParams = () => {
	if (getAppParamValue("clear_access_token") === 'true') {
		storage.removeItem('base44_access_token');
		storage.removeItem('token');
	}
	return {
		appId: getAppParamValue("app_id", { defaultValue: import.meta.env.VITE_BASE44_APP_ID }),
		token: getAppParamValue("access_token", { removeFromUrl: true }),
		fromUrl: getAppParamValue("from_url", { defaultValue: window.location.href }),
		functionsVersion: getAppParamValue("functions_version", { defaultValue: import.meta.env.VITE_BASE44_FUNCTIONS_VERSION }),
		appBaseUrl: getAppParamValue("app_base_url", { defaultValue: import.meta.env.VITE_BASE44_APP_BASE_URL }),
	}
}

export const appParams = { ...getAppParams() }
```

## src/lib/authReturnTo.js
```javascript
export function safeReturnTo() {
  const raw = new URLSearchParams(window.location.search).get("returnTo");
  if (!raw) return "/";
  try {
    const url = new URL(raw, window.location.origin);
    if (url.origin !== window.location.origin) return "/";
    for (const p of ["access_token", "clear_access_token", "app_id", "app_base_url", "functions_version", "from_url"]) {
      url.searchParams.delete(p);
    }
    const path = url.pathname + url.search;
    if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return "/";
    return path;
  } catch {
    return "/";
  }
}
```

## src/lib/utils.js
```javascript
import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export const isIframe = window.self !== window.top;
```

## src/lib/query-client.js
```javascript
import { QueryClient } from '@tanstack/react-query';

export const queryClientInstance = new QueryClient({
	defaultOptions: {
		queries: { refetchOnWindowFocus: false, retry: 1 },
	},
});
```

## src/lib/AuthContext.jsx
```jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { appParams } from '@/lib/app-params';
import { createAxiosClient } from '@base44/sdk/dist/utils/axios-client';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingPublicSettings, setIsLoadingPublicSettings] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [appPublicSettings, setAppPublicSettings] = useState(null);

  useEffect(() => { checkAppState(); }, []);

  const checkAppState = async () => {
    try {
      setIsLoadingPublicSettings(true);
      setAuthError(null);
      const appClient = createAxiosClient({
        baseURL: `/api/apps/public`,
        headers: { 'X-App-Id': appParams.appId },
        token: appParams.token,
        interceptResponses: true
      });
      try {
        const publicSettings = await appClient.get(`/prod/public-settings/by-id/${appParams.appId}`);
        setAppPublicSettings(publicSettings);
        if (appParams.token) {
          await checkUserAuth();
        } else {
          setIsLoadingAuth(false);
          setIsAuthenticated(false);
          setAuthChecked(true);
        }
        setIsLoadingPublicSettings(false);
      } catch (appError) {
        console.error('App state check failed:', appError);
        if (appError.status === 403 && appError.data?.extra_data?.reason) {
          const reason = appError.data.extra_data.reason;
          if (reason === 'auth_required') {
            setAuthError({ type: 'auth_required', message: 'Authentication required' });
          } else if (reason === 'user_not_registered') {
            setAuthError({ type: 'user_not_registered', message: 'User not registered for this app' });
          } else {
            setAuthError({ type: reason, message: appError.message });
          }
        } else {
          setAuthError({ type: 'unknown', message: appError.message || 'Failed to load app' });
        }
        setIsLoadingPublicSettings(false);
        setIsLoadingAuth(false);
      }
    } catch (error) {
      console.error('Unexpected error:', error);
      setAuthError({ type: 'unknown', message: error.message || 'An unexpected error occurred' });
      setIsLoadingPublicSettings(false);
      setIsLoadingAuth(false);
    }
  };

  const checkUserAuth = async () => {
    try {
      setIsLoadingAuth(true);
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      setIsAuthenticated(true);
      setIsLoadingAuth(false);
      setAuthChecked(true);
    } catch (error) {
      console.error('User auth check failed:', error);
      setIsLoadingAuth(false);
      setIsAuthenticated(false);
      setAuthChecked(true);
      if (error.status === 401 || error.status === 403) {
        setAuthError({ type: 'auth_required', message: 'Authentication required' });
      }
    }
  };

  const logout = (shouldRedirect = true) => {
    setUser(null);
    setIsAuthenticated(false);
    if (shouldRedirect) base44.auth.logout(window.location.href);
    else base44.auth.logout();
  };

  const navigateToLogin = () => { base44.auth.redirectToLogin(window.location.href); };

  return (
    <AuthContext.Provider value={{
      user, isAuthenticated, isLoadingAuth, isLoadingPublicSettings,
      authError, appPublicSettings, authChecked, logout, navigateToLogin,
      checkUserAuth, checkAppState
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
```

## src/lib/permissions.js
```javascript
export const isAdmin = (user) => user?.role === 'admin';

export const userField = (user, key) => {
  if (!user) return undefined;
  return user[key] ?? user.data?.[key];
};

export const can = (user, perm) => isAdmin(user) || userField(user, perm) === true;

export const userWarehouse = (user) => userField(user, 'warehouse');

export const actorName = (user) => user?.full_name || user?.email || '';
```

## src/lib/warehouses.js
```javascript
export const WAREHOUSES = ['SK02', 'SK01', '110'];
export const SUBINVS = ['Zone 1', 'Zone 2', 'Zone 3', 'Zone 4', 'الساحة', 'Waiting Area'];
export const WAITING_AREA = 'Waiting Area';
```

## src/lib/inventory.js
```javascript
export function buildBalanceMap(items, issues, receipts) {
  const map = {};
  items.forEach((it) => { map[it.id] = Number(it.total) || 0; });
  receipts.forEach((r) => {
    if (!r.cancelled && r.item_id) map[r.item_id] = (map[r.item_id] || 0) + (Number(r.quantity) || 0);
  });
  issues.forEach((i) => {
    if (!i.cancelled && i.item_id) map[i.item_id] = (map[i.item_id] || 0) - (Number(i.quantity) || 0);
  });
  return map;
}

export function balanceOf(item, map) {
  return map?.[item.id] ?? (Number(item.total) || 0);
}

export function flowMaps(issues, receipts) {
  const inMap = {};
  const outMap = {};
  receipts.forEach((r) => {
    if (!r.cancelled && r.item_id) inMap[r.item_id] = (inMap[r.item_id] || 0) + (Number(r.quantity) || 0);
  });
  issues.forEach((i) => {
    if (!i.cancelled && i.item_id) outMap[i.item_id] = (outMap[i.item_id] || 0) + (Number(i.quantity) || 0);
  });
  return { inMap, outMap };
}

export function exportToExcel(filename, headers, rows) {
  const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const head = `<tr>${headers.map((h) => `<th style="background:#eef2f7;font-weight:600;border:1px solid #ccc;padding:6px">${esc(h)}</th>`).join('')}</tr>`;
  const body = rows.map((r) => `<tr>${r.map((c) => `<td style="border:1px solid #ccc;padding:6px">${esc(c)}</td>`).join('')}</tr>`).join('');
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Sheet1</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head><body><table border="1">${head}${body}</table></body></html>`;
  const blob = new Blob(['\ufeff', html], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${filename}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

export function exportWorkbook(filename, sheets) {
  const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const cell = (v) => {
    if (v === null || v === undefined || v === '') return '<Cell><Data ss:Type="String"></Data></Cell>';
    const n = Number(v);
    if (!Number.isNaN(n) && typeof v !== 'boolean' && String(v).trim() !== '') return `<Cell><Data ss:Type="Number">${esc(v)}</Data></Cell>`;
    return `<Cell><Data ss:Type="String">${esc(v)}</Data></Cell>`;
  };
  const sheetXml = sheets.map((sh) => {
    const header = `<Row>${sh.headers.map((h) => `<Cell><Data ss:Type="String">${esc(h)}</Data></Cell>`).join('')}</Row>`;
    const body = sh.rows.map((r) => `<Row>${r.map(cell).join('')}</Row>`).join('');
    return `<Worksheet ss:Name="${esc(sh.name)}"><Table>${header}${body}</Table></Worksheet>`;
  }).join('');
  const xml = `<?xml version="1.0"?>\n<?mso-application progid="Excel.Sheet"?>\n<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">${sheetXml}</Workbook>`;
  const blob = new Blob(['\ufeff', xml], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${filename}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
```

## src/lib/PageNotFound.jsx
```jsx
import { useLocation } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';

export default function PageNotFound({}) {
    const location = useLocation();
    const pageName = location.pathname.substring(1);

    const { data: authData, isFetched } = useQuery({
        queryKey: ['user'],
        queryFn: async () => {
            try {
                const user = await base44.auth.me();
                return { user, isAuthenticated: true };
            } catch (error) {
                return { user: null, isAuthenticated: false };
            }
        }
    });
    
    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
            <div className="max-w-md w-full">
                <div className="text-center space-y-6">
                    <div className="space-y-2">
                        <h1 className="text-7xl font-light text-slate-300">404</h1>
                        <div className="h-0.5 w-16 bg-slate-200 mx-auto"></div>
                    </div>
                    <div className="space-y-3">
                        <h2 className="text-2xl font-medium text-slate-800">Page Not Found</h2>
                        <p className="text-slate-600 leading-relaxed">
                            The page <span className="font-medium text-slate-700">"{pageName}"</span> could not be found in this application.
                        </p>
                    </div>
                    {isFetched && authData.isAuthenticated && authData.user?.role === 'admin' && (
                        <div className="mt-8 p-4 bg-slate-100 rounded-lg border border-slate-200">
                            <div className="flex items-start space-x-3">
                                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-orange-100 flex items-center justify-center mt-0.5">
                                    <div className="w-2 h-2 rounded-full bg-orange-400"></div>
                                </div>
                                <div className="text-left space-y-1">
                                    <p className="text-sm font-medium text-slate-700">Admin Note</p>
                                    <p className="text-sm text-slate-600 leading-relaxed">
                                        This could mean that the AI hasn't implemented this page yet. Ask it to implement it in the chat.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                    <div className="pt-6">
                        <button onClick={() => window.location.href = '/'}
                            className="inline-flex items-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                            Go Home
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
```

## src/hooks/useInventoryData.jsx
```jsx
import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

const InventoryContext = createContext(null);

async function loadAll(entity, sort = '-created_date', pageSize = 1000) {
  let all = [];
  let skip = 0;
  while (true) {
    const batch = await entity.list(sort, pageSize, skip);
    const arr = Array.isArray(batch) ? batch : batch?.data || [];
    all = all.concat(arr);
    if (arr.length < pageSize) break;
    skip += pageSize;
    if (skip > 20000) break;
  }
  return all;
}

export function InventoryProvider({ children }) {
  const [items, setItems] = useState([]);
  const [issues, setIssues] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [itemsLoading, setItemsLoading] = useState(true);
  const [movementsLoading, setMovementsLoading] = useState(true);

  const reload = useCallback(async () => {
    setItemsLoading(true);
    setMovementsLoading(true);
    try {
      const itemsP = loadAll(base44.entities.Item).then((it) => { setItems(it); });
      const movP = Promise.all([
        loadAll(base44.entities.IssueTransaction),
        loadAll(base44.entities.ReceiptTransaction),
        loadAll(base44.entities.TransferTransaction),
      ]).then(([is, re, tr]) => { setIssues(is); setReceipts(re); setTransfers(tr); });
      await itemsP;
      setItemsLoading(false);
      await movP;
      setMovementsLoading(false);
    } catch (e) {
      setItemsLoading(false);
      setMovementsLoading(false);
      throw e;
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const loading = itemsLoading || movementsLoading;

  const upsertItem = useCallback((item) => setItems((prev) => {
    const idx = prev.findIndex((i) => i.id === item.id);
    if (idx >= 0) { const copy = [...prev]; copy[idx] = { ...copy[idx], ...item }; return copy; }
    return [item, ...prev];
  }), []);
  const removeItem = useCallback((id) => setItems((prev) => prev.filter((i) => i.id !== id)), []);

  const addIssue = useCallback((rec) => setIssues((prev) => [rec, ...prev]), []);
  const patchIssue = useCallback((id, patch) => setIssues((prev) => prev.map((i) => i.id === id ? { ...i, ...patch } : i)), []);

  const addReceipt = useCallback((rec) => setReceipts((prev) => [rec, ...prev]), []);
  const patchReceipt = useCallback((id, patch) => setReceipts((prev) => prev.map((r) => r.id === id ? { ...r, ...patch } : r)), []);

  const addTransfer = useCallback((rec) => setTransfers((prev) => [rec, ...prev]), []);
  const patchTransfer = useCallback((id, patch) => setTransfers((prev) => prev.map((t) => t.id === id ? { ...t, ...patch } : t)), []);

  return (
    <InventoryContext.Provider value={{
      items, issues, receipts, transfers, loading, itemsLoading, movementsLoading, reload,
      upsertItem, removeItem,
      addIssue, patchIssue,
      addReceipt, patchReceipt,
      addTransfer, patchTransfer,
    }}>
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventoryData() {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error('useInventoryData must be used within InventoryProvider');
  return ctx;
}
```

## src/hooks/use-mobile.jsx
```jsx
import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState(undefined)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => { setIsMobile(window.innerWidth < MOBILE_BREAKPOINT) }
    mql.addEventListener("change", onChange)
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    return () => mql.removeEventListener("change", onChange);
  }, [])

  return !!isMobile
}
```

## src/hooks/use-size.jsx
```jsx
import * as React from "react"

export function useSize(ref) {
  const [size, setSize] = React.useState(null)

  React.useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const rect = element.getBoundingClientRect()
    setSize({ width: rect.width, height: rect.height })
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize({ width, height })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])

  return size
}
```

## src/components/Layout.jsx
```jsx
import { Outlet, NavLink } from 'react-router-dom';
import { Boxes, Scale, ArrowUpFromLine, ArrowDownToLine, Replace, Truck, LogOut, User, Users } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { InventoryProvider } from '@/hooks/useInventoryData';
import ThemeToggle from '@/components/ThemeToggle';
import { useAuth } from '@/lib/AuthContext';
import { isAdmin, can, userField } from '@/lib/permissions';

const nav = [
  { to: '/items', label: 'الأصناف', icon: Boxes },
  { to: '/balances', label: 'الأرصدة', icon: Scale },
  { to: '/issue', label: 'صرف', icon: ArrowUpFromLine },
  { to: '/receipt', label: 'استلام', icon: ArrowDownToLine },
  { to: '/transfer', label: 'تحويل', icon: Replace },
  { to: '/warehouse-transfer', label: 'نقل بين المخازن', icon: Truck, perm: 'perm_transfer_external' },
  { to: '/users', label: 'المستخدمون', icon: Users, adminOnly: true },
  { to: '/profile', label: 'الملف الشخصي', icon: User },
];

export default function Layout() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen flex bg-background" dir="rtl">
      <aside className="w-64 shrink-0 bg-gradient-to-b from-slate-900 to-slate-950 text-slate-300 flex flex-col sticky top-0 h-screen border-e border-slate-800">
        <div className="h-16 flex items-center px-5 border-b border-slate-800/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white leading-tight">SKM-ERB</div>
              <div className="text-[11px] text-slate-400">إدارة المخزون</div>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <div className="px-3 pt-2 pb-1 text-[11px] font-semibold text-slate-500 tracking-wider">القائمة الرئيسية</div>
          {nav.filter((n) => (!n.adminOnly || isAdmin(user)) && (!n.perm || can(user, n.perm))).map(({ to, label, icon: Icon }) => (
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
          <div className="px-3 py-2 mb-1 rounded-lg bg-slate-800/40 text-xs">
            <div className="font-medium text-slate-200 truncate">{user?.full_name || user?.email || '—'}</div>
            <div className="text-slate-400">{isAdmin(user) ? 'أدمن' : (userField(user, 'warehouse') ? `مخزن ${userField(user, 'warehouse')}` : 'مستخدم')}</div>
          </div>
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
    if (!authChecked && !isLoadingAuth) {
      checkUserAuth();
    }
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
      .slice(0, 200);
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
              <div className="text-[11px] text-muted-foreground mt-0.5">الموقع: {it.locator} • {it.subinv} • {it.warehouse}</div>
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
import { WAREHOUSES, SUBINVS } from '@/lib/warehouses';
import { useToast } from '@/components/ui/use-toast';

const empty = { code: '', description: '', locator: '', subinv: 'Zone 1', category: '', uom: '', warehouse: 'SK02', total: 0 };

export default function ItemFormDialog({ open, onOpenChange, item, onSaved }) {
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setForm(item ? { ...item, total: item.total || 0 } : empty);
  }, [item, open]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    if (!form.code?.trim()) { toast({ title: 'الكود مطلوب', variant: 'destructive' }); return; }
    setSaving(true);
    try {
      const payload = { ...form, total: Number(form.total) || 0 };
      const saved = item ? await base44.entities.Item.update(item.id, payload) : await base44.entities.Item.create(payload);
      toast({ title: item ? 'تم تعديل الصنف' : 'تم إضافة الصنف' });
      onSaved?.(saved || { ...(item || {}), ...payload });
      onOpenChange(false);
    } catch (e) {
      toast({ title: 'حدث خطأ', description: String(e.message || e), variant: 'destructive' });
    } finally { setSaving(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{item ? 'تعديل صنف' : 'إضافة صنف'}</DialogTitle>
        </DialogHeader>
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
          <Field label="المخزن">
            <Select value={form.warehouse} onValueChange={(v) => set('warehouse', v)}>
              <SelectTrigger><SelectValue placeholder="المخزن" /></SelectTrigger>
              <SelectContent>{WAREHOUSES.map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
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
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
```

## src/components/ImportItemsDialog.jsx
```jsx
import { useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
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
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQuotes = false; }
      else field += c;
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
    records.push({ code, description: get(cDesc), locator: get(cLoc), subinv: get(cSub), category: get(cCat), uom: get(cUom), total: Number(get(cTot)) || 0, warehouse: get(cWh) || 'SK02' });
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
    let created = 0;
    let failed = 0;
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
          <DialogTitle className="flex items-center gap-2"><FileSpreadsheet className="w-5 h-5 text-indigo-600" />استيراد أصناف من ملف CSV</DialogTitle>
          <DialogDescription>
            يجب أن يحتوي الملف على عمود Code على الأقل. الأعمدة المدعومة: Code, Description, Locator, Subinv, Category, UOM, Total, Warehouse. إذا لم يوجد عمود Warehouse يُعتمد SK02.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {!result ? (
            <>
              <div className="rounded-lg border-2 border-dashed border-border hover:border-indigo-400 transition-colors p-6 text-center">
                <input ref={inputRef} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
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
              <Button onClick={run} disabled={importing || !records.length}>{importing ? 'جارٍ الاستيراد...' : `استيراد ${records.length || ''} صنف`}</Button>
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

## src/components/NoPermission.jsx
```jsx
export default function NoPermission({ message = 'لا تملك صلاحية للقيام بهذه العملية' }) {
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300 p-4 text-sm">
      {message}
    </div>
  );
}
```

## src/components/BalanceCharts.jsx
```jsx
import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Card } from '@/components/ui/card';
import { TrendingUp, PieChart as PieIcon } from 'lucide-react';

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))', 'hsl(217 91% 60%)', 'hsl(280 65% 60%)', 'hsl(340 75% 60%)'];
const tooltipStyle = { background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 8, color: 'hsl(var(--popover-foreground))', fontSize: 12 };

export default function BalanceCharts({ items, issues, balanceMap }) {
  const topItems = useMemo(() => {
    const map = {};
    issues.filter((i) => !i.cancelled && i.item_id).forEach((i) => { map[i.item_id] = (map[i.item_id] || 0) + (Number(i.quantity) || 0); });
    return Object.entries(map).map(([id, qty]) => ({ code: items.find((x) => x.id === id)?.code || '—', qty })).sort((a, b) => b.qty - a.qty).slice(0, 8);
  }, [items, issues]);

  const subData = useMemo(() => {
    const map = {};
    items.forEach((it) => { const k = it.subinv || '—'; map[k] = (map[k] || 0) + (balanceMap[it.id] ?? Number(it.total) ?? 0); });
    return Object.entries(map).map(([subinv, balance]) => ({ subinv, balance })).sort((a, b) => b.balance - a.balance);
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
          <p className="text-slate-600 mb-8">You are not registered to use this application. Please contact the app administrator to request access.</p>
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

---

نهاية الجزء 1. تابع في `src/SOURCE_CODE_2.md` (الصفحات) و `src/SOURCE_CODE_3.md` (المصادقة + الكيانات + الدالة الخلفية).