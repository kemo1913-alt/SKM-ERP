# الكود المصدري الكامل — الجزء 3/3 (المصادقة + الكيانات + الدالة الخلفية)

يحتوي هذا الجزء على صفحات المصادقة، وكيانات قاعدة البيانات، والدالة الخلفية. الإعدادات والمكتبات والمكوّنات في `src/SOURCE_CODE_1.md`، والصفحات في `src/SOURCE_CODE_2.md`.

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
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    base44.auth.loginWithProvider("google", returnTo);
  };

  return (
    <AuthLayout
      icon={LogIn}
      title="Welcome back"
      subtitle="Log in to your account"
      footer={
        <>
          Don't have an account?{" "}
          <Link to={"/register" + (returnTo !== "/" ? "?returnTo=" + encodeURIComponent(returnTo) : "")} className="text-primary font-medium hover:underline">
            Create one
          </Link>
        </>
      }
    >
      <Button variant="outline" className="w-full h-12 text-sm font-medium mb-6" onClick={handleGoogle}>
        <GoogleIcon className="w-5 h-5 mr-2" />
        Continue with Google
      </Button>
      <div className="relative mb-6">
        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
        <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-3 text-muted-foreground">or</span></div>
      </div>
      {error && (<div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>)}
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
          {loading ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" />Logging in...</>) : "Log in"}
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
    try {
      await base44.auth.register({ email, password });
      setShowOtp(true);
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setError("");
    setLoading(true);
    try {
      const result = await base44.auth.verifyOtp({ email, otpCode });
      if (result?.access_token) base44.auth.setToken(result.access_token);
      window.location.href = safeReturnTo();
    } catch (err) {
      setError(err.message || "Invalid verification code");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    try {
      await base44.auth.resendOtp(email);
      toast({ title: "Code sent", description: "Check your email for the new code." });
    } catch (err) {
      setError(err.message || "Failed to resend code");
    }
  };

  const handleGoogle = () => { base44.auth.loginWithProvider("google", safeReturnTo()); };

  if (showOtp) {
    return (
      <AuthLayout icon={Mail} title="Verify your email" subtitle={`We sent a code to ${email}`}>
        {error && (<div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>)}
        <div className="flex justify-center mb-6">
          <InputOTP maxLength={6} value={otpCode} onChange={setOtpCode} autoFocus autoComplete="one-time-code">
            <InputOTPGroup>
              <InputOTPSlot index={0} /><InputOTPSlot index={1} /><InputOTPSlot index={2} />
              <InputOTPSlot index={3} /><InputOTPSlot index={4} /><InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
        </div>
        <Button className="w-full h-12 font-medium" onClick={handleVerify} disabled={loading || otpCode.length < 6}>
          {loading ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" />Verifying...</>) : "Verify"}
        </Button>
        <p className="text-center text-sm text-muted-foreground mt-4">
          Didn't receive the code?{" "}
          <button onClick={handleResend} className="text-primary font-medium hover:underline">Resend</button>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      icon={UserPlus}
      title="Create your account"
      subtitle="Sign up to get started"
      footer={
        <>
          Already have an account?{" "}
          <Link to={"/login" + (safeReturnTo() !== "/" ? "?returnTo=" + encodeURIComponent(safeReturnTo()) : "")} className="text-primary font-medium hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <Button variant="outline" className="w-full h-12 text-sm font-medium mb-6" onClick={handleGoogle}>
        <GoogleIcon className="w-5 h-5 mr-2" />Continue with Google
      </Button>
      <div className="relative mb-6">
        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
        <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-3 text-muted-foreground">or</span></div>
      </div>
      {error && (<div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>)}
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
          {loading ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating account...</>) : "Create account"}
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
    try {
      await base44.auth.resetPasswordRequest(email);
    } catch {
      // Always show success regardless
    } finally {
      setLoading(false);
      setSent(true);
    }
  };

  return (
    <AuthLayout
      icon={Mail}
      title="Reset password"
      subtitle="We'll send you a link to reset it"
      footer={
        <Link to="/login" className="text-primary font-medium hover:underline">
          <ArrowLeft className="w-3 h-3 inline mr-1" />Back to log in
        </Link>
      }
    >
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
            {loading ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" />Sending...</>) : "Send reset link"}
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
    } catch (err) {
      setError(err.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  if (!resetToken) {
    return (
      <AuthLayout
        icon={AlertTriangle}
        title="Invalid reset link"
        subtitle="This password reset link is missing or invalid"
        footer={<Link to="/forgot-password" className="text-primary font-medium hover:underline">Request a new link</Link>}
      >
        <p className="text-sm text-foreground text-center">
          The link you used appears to be incomplete. Please request a new password reset email.
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout icon={Lock} title="New password" subtitle="Enter your new password below">
      {error && (<div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>)}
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
          {loading ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" />Resetting...</>) : "Reset password"}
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
      } catch (e) {
        setError("Could not load this authorization request. Please try again.");
      } finally {
        if (!redirecting) setChecking(false);
      }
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
          try { detail = (await res.json()).detail; } catch (_) { /* keep default */ }
          setReconnect(detail || "This authorization can no longer be completed. Reconnect from your AI client to try again.");
          setSubmitting(false);
          return;
        }
        throw new Error("Could not complete authorization. Please try again.");
      }
      const data = await res.json();
      window.location.href = data.redirect_url;
      if (!/^https?:/i.test(data.redirect_url)) { setDecided(action); setSubmitting(false); }
    } catch (e) {
      setError(e.message);
      setSubmitting(false);
    }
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
    return (
      <AuthLayout icon={ShieldCheck} title={decided === "approve" ? "Access granted" : "Access denied"} subtitle={`You can return to ${client} and close this window.`} />
    );
  }

  if (reconnect) {
    return (
      <AuthLayout icon={ShieldCheck} title="Reconnect required">
        <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{reconnect}</div>
      </AuthLayout>
    );
  }

  if (error && !info) {
    return (
      <AuthLayout icon={ShieldCheck} title="Authorize access">
        <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>
      </AuthLayout>
    );
  }

  const tools = Array.isArray(info.tools) ? info.tools : [];

  return (
    <AuthLayout icon={ShieldCheck} title="Authorize access" subtitle={`${client} wants to access ${appName} on your behalf`}>
      {error && (<div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>)}
      <p className="text-sm font-medium text-foreground mb-2">
        {tools.length ? `It will be able to use these tools in ${appName}:` : "No tools requested"}
      </p>
      {tools.length > 0 && (
        <ul className="space-y-2 text-sm mb-6">
          {tools.map((tool) => (
            <li key={tool.name} className="flex flex-col">
              <span className="text-foreground font-medium">{tool.title || tool.name}</span>
              {tool.description && (<span className="text-muted-foreground">{tool.description}</span>)}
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

## base44/config.jsonc
```json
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

## base44/entities/Item.jsonc
```json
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
    "warehouse": { "type": "string", "title": "Warehouse", "default": "SK02" },
    "total": { "type": "number", "title": "Total", "default": 0 }
  },
  "required": ["code"],
  "rls": {
    "read": {
      "$or": [
        { "user_condition": { "role": "admin" } },
        { "data.warehouse": "{{user.data.warehouse}}" }
      ]
    },
    "create": {
      "$or": [
        { "user_condition": { "role": "admin" } },
        { "data.warehouse": "{{user.data.warehouse}}" }
      ]
    },
    "update": { "user_condition": { "role": "admin" } },
    "delete": { "user_condition": { "role": "admin" } }
  }
}
```

## base44/entities/IssueTransaction.jsonc
```json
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
    "transfer_id": { "type": "string", "title": "Transfer Id" },
    "created_by_name": { "type": "string", "title": "Created By" }
  },
  "required": ["code", "quantity"],
  "rls": {
    "read": {
      "$or": [
        { "user_condition": { "role": "admin" } },
        { "data.warehouse": "{{user.data.warehouse}}" }
      ]
    },
    "create": {
      "$or": [
        { "user_condition": { "role": "admin" } },
        { "data.warehouse": "{{user.data.warehouse}}" }
      ]
    },
    "update": {
      "$or": [
        { "user_condition": { "role": "admin" } },
        { "data.warehouse": "{{user.data.warehouse}}" }
      ]
    },
    "delete": { "user_condition": { "role": "admin" } }
  }
}
```

## base44/entities/ReceiptTransaction.jsonc
```json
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
    "transfer_id": { "type": "string", "title": "Transfer Id" },
    "created_by_name": { "type": "string", "title": "Created By" }
  },
  "required": ["code", "quantity"],
  "rls": {
    "read": {
      "$or": [
        { "user_condition": { "role": "admin" } },
        { "data.warehouse": "{{user.data.warehouse}}" }
      ]
    },
    "create": {
      "$or": [
        { "user_condition": { "role": "admin" } },
        { "data.warehouse": "{{user.data.warehouse}}" }
      ]
    },
    "update": {
      "$or": [
        { "user_condition": { "role": "admin" } },
        { "data.warehouse": "{{user.data.warehouse}}" }
      ]
    },
    "delete": { "user_condition": { "role": "admin" } }
  }
}
```

## base44/entities/TransferTransaction.jsonc
```json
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
    "from_subinv": { "type": "string", "title": "From Subinv" },
    "to_subinv": { "type": "string", "title": "To Subinv" },
    "transfer_type": { "type": "string", "enum": ["internal", "external"], "default": "internal", "title": "Transfer Type" },
    "quantity": { "type": "number", "title": "Quantity" },
    "date": { "type": "string", "format": "date-time", "title": "Date" },
    "notes": { "type": "string", "title": "Notes" },
    "cancelled": { "type": "boolean", "default": false, "title": "Cancelled" },
    "cancelled_date": { "type": "string", "format": "date-time", "title": "Cancelled Date" },
    "created_by_name": { "type": "string", "title": "Created By" }
  },
  "required": ["code", "quantity"],
  "rls": {
    "read": {
      "$or": [
        { "user_condition": { "role": "admin" } },
        { "data.from_warehouse": "{{user.data.warehouse}}" },
        { "data.to_warehouse": "{{user.data.warehouse}}" }
      ]
    },
    "create": {
      "$or": [
        { "user_condition": { "role": "admin" } },
        { "data.from_warehouse": "{{user.data.warehouse}}" }
      ]
    },
    "update": {
      "$or": [
        { "user_condition": { "role": "admin" } },
        { "data.from_warehouse": "{{user.data.warehouse}}" }
      ]
    },
    "delete": { "user_condition": { "role": "admin" } }
  }
}
```

## base44/entities/User.jsonc
```json
{
  "name": "User",
  "type": "object",
  "properties": {
    "role": { "type": "string", "default": "user", "title": "Role" },
    "warehouse": { "type": "string", "title": "Assigned Warehouse" },
    "perm_issue": { "type": "boolean", "default": false, "title": "Can Issue" },
    "perm_receipt": { "type": "boolean", "default": false, "title": "Can Receipt" },
    "perm_transfer_internal": { "type": "boolean", "default": false, "title": "Can Transfer Internal" },
    "perm_transfer_external": { "type": "boolean", "default": false, "title": "Can Transfer External" },
    "perm_export": { "type": "boolean", "default": false, "title": "Can Export Excel" }
  }
}
```

## base44/functions/warehouseTransfer/entry.ts
```typescript
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

const WAITING_AREA = 'Waiting Area';
const WAREHOUSES = ['SK02', 'SK01', '110'];

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const actor = user.full_name || user.email || '';
    const permExternal = user.perm_transfer_external ?? user.data?.perm_transfer_external;
    const admin = user.role === 'admin';
    if (!admin && !permExternal) return Response.json({ error: 'لا تملك صلاحية النقل بين المخازن' }, { status: 403 });
    const userWh = user.warehouse ?? user.data?.warehouse;
    const svc = base44.asServiceRole;

    if (body.action === 'cancel') {
      const t = await svc.entities.TransferTransaction.get(body.transfer_id);
      if (!t) return Response.json({ error: 'التحويل غير موجود' }, { status: 404 });
      if (!admin && t.from_warehouse !== userWh) return Response.json({ error: 'لا يمكن إلغاء تحويل من مخزن آخر' }, { status: 403 });
      if (t.cancelled) return Response.json({ error: 'التحويل ملغى مسبقاً' }, { status: 400 });
      const now = new Date().toISOString();
      await svc.entities.TransferTransaction.update(t.id, { cancelled: true, cancelled_date: now });
      const linkedIssues = await svc.entities.IssueTransaction.filter({ transfer_id: t.id });
      const linkedReceipts = await svc.entities.ReceiptTransaction.filter({ transfer_id: t.id });
      for (const i of linkedIssues) if (!i.cancelled) await svc.entities.IssueTransaction.update(i.id, { cancelled: true, cancelled_date: now });
      for (const r of linkedReceipts) if (!r.cancelled) await svc.entities.ReceiptTransaction.update(r.id, { cancelled: true, cancelled_date: now });
      return Response.json({
        transfer: { id: t.id, cancelled: true, cancelled_date: now },
        issues: linkedIssues.map((i) => ({ id: i.id, cancelled: true, cancelled_date: now })),
        receipts: linkedReceipts.map((r) => ({ id: r.id, cancelled: true, cancelled_date: now })),
      });
    }

    // create
    const q = Number(body.quantity);
    if (!q || q <= 0) return Response.json({ error: 'أدخل كمية صحيحة' }, { status: 400 });
    const toWarehouse = body.to_warehouse;
    if (!WAREHOUSES.includes(toWarehouse)) return Response.json({ error: 'مخزن وجهة غير صالح' }, { status: 400 });
    const source = await svc.entities.Item.get(body.source_item_id);
    if (!source) return Response.json({ error: 'الصنف غير موجود' }, { status: 404 });
    if (!admin && source.warehouse !== userWh) return Response.json({ error: 'لا يمكن النقل من مخزن آخر' }, { status: 403 });
    if (source.warehouse === toWarehouse) return Response.json({ error: 'لا يمكن النقل لنفس المخزن' }, { status: 400 });

    const [issues, receipts] = await Promise.all([
      svc.entities.IssueTransaction.filter({ item_id: source.id }),
      svc.entities.ReceiptTransaction.filter({ item_id: source.id }),
    ]);
    const bal = (source.total || 0)
      + receipts.filter((r) => !r.cancelled).reduce((s, r) => s + (r.quantity || 0), 0)
      - issues.filter((i) => !i.cancelled).reduce((s, i) => s + (i.quantity || 0), 0);
    if (q > bal) return Response.json({ error: 'الرصيد غير كافٍ', balance: bal }, { status: 400 });

    const toLocator = body.to_locator || WAITING_AREA;
    const existing = await svc.entities.Item.filter({ code: source.code, warehouse: toWarehouse, subinv: WAITING_AREA });
    let dest = existing[0];
    if (!dest) {
      dest = await svc.entities.Item.create({
        code: source.code, description: source.description, locator: toLocator,
        subinv: WAITING_AREA, category: source.category, uom: source.uom, warehouse: toWarehouse, total: 0,
      });
    }

    const now = new Date().toISOString();
    const tr = await svc.entities.TransferTransaction.create({
      item_id: source.id, dest_item_id: dest.id, code: source.code, description: source.description,
      from_locator: source.locator, to_locator: toLocator, from_warehouse: source.warehouse,
      to_warehouse: toWarehouse, from_subinv: source.subinv, to_subinv: WAITING_AREA,
      transfer_type: 'external', quantity: q, date: now, notes: body.notes || '',
      created_by_name: actor,
    });
    const iss = await svc.entities.IssueTransaction.create({
      item_id: source.id, code: source.code, description: source.description, locator: source.locator,
      warehouse: source.warehouse, quantity: q, date: now,
      notes: `نقل بين المخازن -> ${toWarehouse} / ${WAITING_AREA}`,
      created_by_name: actor, is_transfer: true, transfer_id: tr.id,
    });
    const rec = await svc.entities.ReceiptTransaction.create({
      item_id: dest.id, code: source.code, description: source.description, locator: toLocator,
      warehouse: toWarehouse, quantity: q, date: now,
      notes: `نقل بين المخازن من ${source.warehouse} / ${source.locator}`,
      created_by_name: actor, is_transfer: true, transfer_id: tr.id,
    });
    return Response.json({ transfer: tr, issue: iss, receipt: rec, dest_item: dest });
  } catch (error) {
    return Response.json({ error: error.message || String(error) }, { status: 500 });
  }
}
```

---

## ملاحظة حول مكوّنات واجهة shadcn/ui
مكوّنات `src/components/ui/*` (button, input, label, card, table, select, dialog, checkbox, badge, use-toast, toaster, input-otp، إلخ) هي مكوّنات قياسية مولّدة من shadcn/ui تُستيردها الصفحات عبر `@/components/ui/...`، ولم تُضمّن هنا لأنها نمطية قياسية مقدّمة من المنصة. المكوّنات المستخدمة فعلياً في الكود أعلاه تشمل: button, input, label, card, table, select, dialog, checkbox, badge, use-toast, toaster, input-otp.

---

## هيكل المشروع الكامل
```
.
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── jsconfig.json
├── components.json
├── base44/
│   ├── config.jsonc
│   ├── entities/
│   │   ├── Item.jsonc
│   │   ├── IssueTransaction.jsonc
│   │   ├── ReceiptTransaction.jsonc
│   │   ├── TransferTransaction.jsonc
│   │   └── User.jsonc
│   └── functions/
│       └── warehouseTransfer/
│           └── entry.ts
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── api/
    │   └── base44Client.js
    ├── lib/
    │   ├── app-params.js
    │   ├── authReturnTo.js
    │   ├── AuthContext.jsx
    │   ├── inventory.js
    │   ├── PageNotFound.jsx
    │   ├── permissions.js
    │   ├── query-client.js
    │   ├── utils.js
    │   └── warehouses.js
    ├── hooks/
    │   ├── use-mobile.jsx
    │   ├── use-size.jsx
    │   └── useInventoryData.jsx
    ├── components/
    │   ├── ui/  (shadcn/ui — button, input, label, card, table, select, dialog, checkbox, badge, use-toast, toaster, input-otp, ...)
    │   ├── AuthLayout.jsx
    │   ├── BalanceCharts.jsx
    │   ├── GoogleIcon.jsx
    │   ├── ImportItemsDialog.jsx
    │   ├── ItemFormDialog.jsx
    │   ├── ItemPicker.jsx
    │   ├── Layout.jsx
    │   ├── NoPermission.jsx
    │   ├── PageHeader.jsx
    │   ├── PartySelect.jsx
    │   ├── ProtectedRoute.jsx
    │   ├── ScrollToTop.jsx
    │   ├── ThemeProvider.jsx
    │   ├── ThemeToggle.jsx
    │   └── UserNotRegisteredError.jsx
    └── pages/
        ├── Balances.jsx
        ├── ForgotPassword.jsx
        ├── Issue.jsx
        ├── Items.jsx
        ├── Login.jsx
        ├── OAuthConsent.jsx
        ├── Profile.jsx
        ├── Receipt.jsx
        ├── Register.jsx
        ├── ResetPassword.jsx
        ├── Transfer.jsx
        ├── Users.jsx
        └── WarehouseTransfer.jsx
```

نهاية الجزء 3 — اكتمل الكود المصدري الكامل في ثلاثة أجزاء.