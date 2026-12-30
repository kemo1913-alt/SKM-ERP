import { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import PageHeader from '@/components/PageHeader';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { userField } from '@/lib/permissions';
import { Lock, Loader2 } from 'lucide-react';

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);

  const sendResetLink = async () => {
    if (!user?.email) { toast({ title: 'لا يوجد بريد مرتبط بالحساب', variant: 'destructive' }); return; }
    setSending(true);
    try {
      const { base44 } = await import('@/api/base44Client');
      await base44.auth.resetPasswordRequest(user.email);
      toast({ title: 'تم إرسال رابط تعيين كلمة المرور', description: 'تحقق من بريدك واتبع الرابط لتعيين كلمة مرور جديدة' });
    } catch (err) {
      toast({ title: 'تعذر الإرسال', description: err.message || 'حدث خطأ', variant: 'destructive' });
    } finally { setSending(false); }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirm) { toast({ title: 'كلمتا المرور غير متطابقتين', variant: 'destructive' }); return; }
    if (!currentPassword || !newPassword) { toast({ title: 'أدخل جميع الحقول', variant: 'destructive' }); return; }
    setSaving(true);
    try {
      const { base44 } = await import('@/api/base44Client');
      await base44.auth.changePassword({ userId: user.id, currentPassword, newPassword });
      toast({ title: 'تم تغيير كلمة المرور' });
      setCurrentPassword(''); setNewPassword(''); setConfirm('');
    } catch (err) {
      const msg = err.status === 401 ? 'كلمة المرور الحالية غير صحيحة'
        : err.status === 422 ? 'كلمة المرور الجديدة لا تفي بالشروط'
        : (err.message || 'حدث خطأ');
      toast({ title: msg, variant: 'destructive' });
    } finally { setSaving(false); }
  };

  return (
    <div className="p-6 space-y-5 max-w-2xl">
      <PageHeader title="الملف الشخصي" subtitle="بيانات حسابك وتغيير كلمة المرور" />
      <Card className="p-5 rounded-xl border-border shadow-sm space-y-3 text-sm">
        <Row label="الاسم" value={user?.full_name || '-'} />
        <Row label="البريد الإلكتروني" value={user?.email || '-'} />
        <Row label="الصلاحية" value={<Badge>{user?.role === 'admin' ? 'أدمن' : 'مستخدم'}</Badge>} />
        <Row label="المخزن المخصص" value={userField(user, 'warehouse') || '-'} />
      </Card>
      <Card className="p-5 rounded-xl border-border shadow-sm">
        <div className="flex items-center gap-2 mb-4"><Lock className="w-4 h-4 text-indigo-500" /><h2 className="font-semibold">تغيير كلمة المرور</h2></div>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5"><Label>كلمة المرور الحالية</Label><Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="••••••••" required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>كلمة المرور الجديدة</Label><Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" required /></div>
            <div className="space-y-1.5"><Label>تأكيد كلمة المرور</Label><Input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="••••••••" required /></div>
          </div>
          <Button type="submit" disabled={saving}>{saving ? <><Loader2 className="w-4 h-4 me-2 animate-spin" />جارٍ الحفظ...</> : 'تغيير كلمة المرور'}</Button>
        </form>
        <div className="mt-4 pt-4 border-t border-border/60">
          <p className="text-sm text-muted-foreground mb-2">مدعو وليس لديك كلمة مرور حالية؟</p>
          <Button variant="outline" onClick={sendResetLink} disabled={sending}>
            {sending ? <><Loader2 className="w-4 h-4 me-2 animate-spin" />جارٍ الإرسال...</> : 'أرسل رابط تعيين كلمة المرور'}
          </Button>
        </div>
      </Card>
    </div>
  );
}

function Row({ label, value }) {
  return (<div className="flex justify-between border-b border-border/60 pb-2 last:border-0"><span className="text-muted-foreground">{label}</span><span className="font-medium text-end">{value}</span></div>);
}