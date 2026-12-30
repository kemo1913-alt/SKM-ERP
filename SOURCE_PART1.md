# إدارة المخازن برو — كود المصدر (الجزء 1: الإعدادات والبنية الأساسية والمنطق)

ملف مرجعي يجمع أكواد التطبيق. لكل ملف ترويسة بمساره. ملاحظة: مكوّنات shadcn/ui في `src/components/ui/*` معيارية ولم تُضمّن.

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
    <title>نظام المخازن</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

## package.json (أهم الحزم المستخدمة)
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
    "preview": "vite preview"
  },
  "dependencies": {
    "@base44/sdk": "^0.8.44",
    "@base44/vite-plugin": "^1.0.32",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "lucide-react": "^0.475.0",
    "next-themes": "^0.4.4",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.26.0",
    "recharts": "^2.15.4",
    "tailwind-merge": "^3.0.2",
    "tailwindcss-animate": "^1.0.7"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.4",
    "autoprefixer": "^10.4.20",
    "tailwindcss": "^3.4.17",
    "vite": "^6.1.0"
  }
}
```

## vite.config.js
```js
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

## jsconfig.json
```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": { "@/*": ["./src/*"] },
    "jsx": "react-jsx",
    "module": "esnext",
    "moduleResolution": "bundler",
    "lib": ["esnext", "dom"],
    "target": "esnext",
    "checkJs": true,
    "skipLibCheck": true,
    "allowSyntheticDefaultImports": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "types": []
  },
  "include": ["src/components/**/*.js", "src/pages/**/*.jsx", "src/Layout.jsx"],
  "exclude": ["node_modules", "dist", "src/vite-plugins", "src/components/ui", "src/api", "src/lib"]
}
```

## tailwind.config.js
```js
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
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
  		fontFamily: {
  			heading: ['var(--font-heading)'],
  			body: ['var(--font-body)'],
  			display: ['var(--font-display)'],
  			mono: ['var(--font-mono)']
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

## base44/config.jsonc
```jsonc
{
  "name": "SKM-ERB",
  "site": {
    "installCommand": "npm install",
    "buildCommand": "npm run build",
    "serveCommand": "npm run dev",
    "outputDirectory": "./dist"
  }
}
```

---

## src/main.jsx
```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'

ReactDOM.createRoot(document.getElementById('root')).render(<App />)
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
    --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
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
  * { @apply border-border outline-ring/50; }
  body { @apply bg-background text-foreground font-body; }
}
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
    if (authError.type === 'user_not_registered') return <UserNotRegisteredError />;
    else if (authError.type === 'auth_required') { navigateToLogin(); return null; }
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

---

## base44/entities/Item.jsonc
```jsonc
{
  "name": "Item",
  "type": "object",
  "properties": {
    "code": { "type": "string", "title": "Code" },
    "description": { "type": "string", "title": "Description" },
    "locator": { "type": "string", "title": "Locator" },
    "subinv": { "type": "string", "title": "Subinv" },
    "category": { "type": "string", "title": "Category" },
    "uom": { "type": "string", "title": "UOM" },
    "warehouse": { "type": "string", "title": "Warehouse", "default": "Zone 1" },
    "total": { "type": "number", "title": "Total", "default": 0 }
  },
  "required": ["code"]
}
```

## base44/entities/IssueTransaction.jsonc
```jsonc
{
  "name": "IssueTransaction",
  "type": "object",
  "properties": {
    "item_id": { "type": "string", "title": "Item" },
    "code": { "type": "string", "title": "Code" },
    "description": { "type": "string", "title": "Description" },
    "locator": { "type": "string", "title": "Locator" },
    "warehouse": { "type": "string", "title": "Warehouse" },
    "quantity": { "type": "number", "title": "Quantity" },
    "date": { "type": "string", "format": "date-time", "title": "Date" },
    "party": { "type": "string", "title": "Party (Issue To)" },
    "order_number": { "type": "string", "title": "Order Number" },
    "notes": { "type": "string", "title": "Notes" },
    "cancelled": { "type": "boolean", "default": false, "title": "Cancelled" },
    "cancelled_date": { "type": "string", "format": "date-time", "title": "Cancelled Date" },
    "is_transfer": { "type": "boolean", "default": false, "title": "Is Transfer" },
    "transfer_id": { "type": "string", "title": "Transfer Id" }
  },
  "required": ["code", "quantity"]
}
```

## base44/entities/ReceiptTransaction.jsonc
```jsonc
{
  "name": "ReceiptTransaction",
  "type": "object",
  "properties": {
    "item_id": { "type": "string", "title": "Item" },
    "code": { "type": "string", "title": "Code" },
    "description": { "type": "string", "title": "Description" },
    "locator": { "type": "string", "title": "Locator" },
    "warehouse": { "type": "string", "title": "Warehouse" },
    "quantity": { "type": "number", "title": "Quantity" },
    "date": { "type": "string", "format": "date-time", "title": "Date" },
    "party": { "type": "string", "title": "Party (Receipt From)" },
    "invoice_number": { "type": "string", "title": "Invoice Number" },
    "notes": { "type": "string", "title": "Notes" },
    "cancelled": { "type": "boolean", "default": false, "title": "Cancelled" },
    "cancelled_date": { "type": "string", "format": "date-time", "title": "Cancelled Date" },
    "is_transfer": { "type": "boolean", "default": false, "title": "Is Transfer" },
    "transfer_id": { "type": "string", "title": "Transfer Id" }
  },
  "required": ["code", "quantity"]
}
```

## base44/entities/TransferTransaction.jsonc
```jsonc
{
  "name": "TransferTransaction",
  "type": "object",
  "properties": {
    "item_id": { "type": "string", "title": "Source Item" },
    "dest_item_id": { "type": "string", "title": "Destination Item" },
    "code": { "type": "string", "title": "Code" },
    "description": { "type": "string", "title": "Description" },
    "from_locator": { "type": "string", "title": "From Locator" },
    "to_locator": { "type": "string", "title": "To Locator" },
    "from_warehouse": { "type": "string", "title": "From Warehouse" },
    "to_warehouse": { "type": "string", "title": "To Warehouse" },
    "quantity": { "type": "number", "title": "Quantity" },
    "date": { "type": "string", "format": "date-time", "title": "Date" },
    "notes": { "type": "string", "title": "Notes" },
    "cancelled": { "type": "boolean", "default": false, "title": "Cancelled" },
    "cancelled_date": { "type": "string", "format": "date-time", "title": "Cancelled Date" }
  },
  "required": ["code", "quantity"]
}
```

---

## src/api/base44Client.js
```js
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
```js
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
```js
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

## src/lib/query-client.js
```js
import { QueryClient } from '@tanstack/react-query';

export const queryClientInstance = new QueryClient({
	defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1 } },
});
```

## src/lib/utils.js
```js
import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export const isIframe = window.self !== window.top;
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
        if (appParams.token) { await checkUserAuth(); }
        else { setIsLoadingAuth(false); setIsAuthenticated(false); setAuthChecked(true); }
        setIsLoadingPublicSettings(false);
      } catch (appError) {
        if (appError.status === 403 && appError.data?.extra_data?.reason) {
          const reason = appError.data.extra_data.reason;
          if (reason === 'auth_required') setAuthError({ type: 'auth_required', message: 'Authentication required' });
          else if (reason === 'user_not_registered') setAuthError({ type: 'user_not_registered', message: 'User not registered for this app' });
          else setAuthError({ type: reason, message: appError.message });
        } else {
          setAuthError({ type: 'unknown', message: appError.message || 'Failed to load app' });
        }
        setIsLoadingPublicSettings(false);
        setIsLoadingAuth(false);
      }
    } catch (error) {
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

  const navigateToLogin = () => base44.auth.redirectToLogin(window.location.href);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, isLoadingAuth, isLoadingPublicSettings, authError, appPublicSettings, authChecked, logout, navigateToLogin, checkUserAuth, checkAppState }}>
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
            try { const user = await base44.auth.me(); return { user, isAuthenticated: true }; }
            catch (error) { return { user: null, isAuthenticated: false }; }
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
                    <div className="pt-6">
                        <button onClick={() => window.location.href = '/' }
                            className="inline-flex items-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                            Go Home
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
```

## src/lib/inventory.js
```js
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
  const esc = (v) =>
    String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const head = `<tr>${headers
    .map((h) => `<th style="background:#eef2f7;font-weight:600;border:1px solid #ccc;padding:6px">${esc(h)}</th>`)
    .join('')}</tr>`;
  const body = rows
    .map((r) => `<tr>${r.map((c) => `<td style="border:1px solid #ccc;padding:6px">${esc(c)}</td>`).join('')}</tr>`)
    .join('');
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body><table border="1">${head}${body}</table></body></html>`;
  const blob = new Blob(['\ufeff', html], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${filename}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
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
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [it, is, re, tr] = await Promise.all([
        loadAll(base44.entities.Item),
        loadAll(base44.entities.IssueTransaction),
        loadAll(base44.entities.ReceiptTransaction),
        loadAll(base44.entities.TransferTransaction),
      ]);
      setItems(it); setIssues(is); setReceipts(re); setTransfers(tr);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  return (
    <InventoryContext.Provider value={{ items, issues, receipts, transfers, loading, reload }}>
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

> تابع الجزء الثاني: `SOURCE_PART2.md` (المكوّنات والصفحات)