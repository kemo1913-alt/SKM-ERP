import { useEffect, useState } from 'react';
import { base44, IS_PLATFORM } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import PageHeader from '@/components/PageHeader';
import PendingApprovals from '@/components/PendingApprovals';
import NoPermission from '@/components/NoPermission';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/components/ui/use-toast';
import { WAREHOUSES } from '@/lib/warehouses';
import { Save, Pencil, Ban, CheckCircle2, Trash2 } from 'lucide-react';

const TH = "[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:border-b-2 [&_th]:border-border";

const PERMS = [
  { key: 'perm_issue', label: 'صرف' },
  { key: 'perm_receipt', label: 'استلام' },
  { key: 'perm_transfer_internal', label: 'نقل داخل المخزن' },
  { key: 'perm_transfer_external', label: 'نقل بين المخازن' },
  { key: 'perm_export', label: 'تصدير Excel' },
  { key: 'perm_import',label: 'استيراد Excel / CSV'},
];

const initDraft = (u) => ({
  full_name: u.full_name ?? '',
  role: u.role || 'user',
  warehouse: u.warehouse ?? u.data?.warehouse ?? '',
  perm_issue: u.perm_issue ?? u.data?.perm_issue ?? false,
  perm_receipt: u.perm_receipt ?? u.data?.perm_receipt ?? false,
  perm_transfer_internal: u.perm_transfer_internal ?? u.data?.perm_transfer_internal ?? false,
  perm_transfer_external: u.perm_transfer_external ?? u.data?.perm_transfer_external ?? false,
  perm_export: u.perm_export ?? u.data?.perm_export ?? false,
  perm_import: u.perm_import ?? u.data?.perm_import ?? false,
});

export default function Users() {
  const { user: me } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [actionId, setActionId] = useState(null);

  const actOnUser = async (u, action) => {
    if (u.id === me?.id || u.role === 'admin') {
      toast({ title: 'لا يمكن إيقاف أو حذف حساب أدمن من هنا', variant: 'destructive' });
      return;
    }
    const isDelete = action === 'delete';
    const label = isDelete ? 'حذف المستخدم نهائيًا' : action === 'disable' ? 'إيقاف حساب المستخدم' : 'إعادة تفعيل الحساب';
    if (!window.confirm(`هل أنت متأكد من ${label}؟\n${u.email || u.full_name || ''}`)) return;
    setActionId(u.id);
    try {
      if (isDelete) await base44.entities.User.delete(u.id);
      else if (action === 'disable') await base44.users.disable(u.id);
      else await base44.users.enable(u.id);
      toast({ title: isDelete ? 'تم حذف الحساب' : action === 'disable' ? 'تم إيقاف الحساب' : 'تم تفعيل الحساب' });
      if (editingId === u.id) setEditingId(null);
      await load();
    } catch (e) {
      toast({ title: 'لم تكتمل العملية', description: String(e?.message || e), variant: 'destructive' });
    } finally { setActionId(null); }
  };
  const load = async () => {
    setLoading(true);
    try {
      const list = await base44.entities.User.list();
      setUsers(Array.isArray(list) ? list : list?.data || []);
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  if (me?.role !== 'admin') return <div className="p-6"><NoPermission message="هذه الصفحة مخصصة للأدمن فقط" /></div>;

  const getDraft = (u) => drafts[u.id] || initDraft(u);
  const setField = (u, k, v) => setDrafts((d) => ({ ...d, [u.id]: { ...getDraft(u), [k]: v } }));

  const save = async (u) => {
    setSavingId(u.id);
    try {
      await base44.entities.User.update(u.id, getDraft(u));
      toast({ title: 'تم حفظ صلاحيات المستخدم' });
      setDrafts((d) => { const n = { ...d }; delete n[u.id]; return n; });
      load();
    } catch (e) {
      toast({ title: 'حدث خطأ', description: String(e.message || e), variant: 'destructive' });
    } finally { setSavingId(null); }
  };

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="المستخدمون" subtitle="طلبات الحسابات والصلاحيات والمخازن" />
      {!IS_PLATFORM && <PendingApprovals />}
      <Card className="rounded-xl border-border shadow-sm overflow-hidden">
        <Table wrapperClassName="max-h-[calc(100vh-220px)]">
          <TableHeader className={TH}>
            <TableRow>
              <TableHead>الاسم</TableHead>
              <TableHead>البريد</TableHead>
              <TableHead>الصلاحية</TableHead>
              <TableHead>المخزن</TableHead>
              {PERMS.map((p) => <TableHead key={p.key} className="text-center">{p.label}</TableHead>)}
              <TableHead>الحالة</TableHead>
              <TableHead className="text-end">حفظ</TableHead>
              <TableHead className="text-center">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4 + PERMS.length + 3} className="text-center text-muted-foreground py-10">جارٍ التحميل...</TableCell></TableRow>
            ) : users.length === 0 ? (
              <TableRow><TableCell colSpan={4 + PERMS.length + 3} className="text-center text-muted-foreground py-10">لا يوجد مستخدمون</TableCell></TableRow>
            ) : users.map((u) => {
              const d = getDraft(u);
              return (
                <TableRow key={u.id} className="even:bg-muted/60 align-middle">
                  <TableCell className="font-medium">
                    {editingId === u.id ? (
                      <input aria-label="اسم المستخدم" className="w-36 rounded border border-input bg-background px-2 py-1 text-sm"
                        value={d.full_name} onChange={(e) => setField(u, 'full_name', e.target.value)} />
                    ) : (u.full_name || '-')}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{u.email || '-'}</TableCell>
                  <TableCell>
                    <Select value={d.role} onValueChange={(v) => setField(u, 'role', v)}>
                      <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">أدمن</SelectItem>
                        <SelectItem value="user">مستخدم</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Select value={d.warehouse} onValueChange={(v) => setField(u, 'warehouse', v)}>
                      <SelectTrigger className="w-24"><SelectValue placeholder="—" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">كل المخازن</SelectItem>
                        {WAREHOUSES.map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  {PERMS.map((p) => (
                    <TableCell key={p.key} className="text-center">
                      <Checkbox checked={d[p.key]} onCheckedChange={(v) => setField(u, p.key, v)} />
                    </TableCell>
                  ))}
                  <TableCell>
                    <Badge variant={u.status === 'disabled' ? 'destructive' : 'secondary'}>
                      {u.status === 'disabled' ? 'موقوف' : u.status === 'pending' ? 'قيد المراجعة' : u.status === 'rejected' ? 'مرفوض' : 'نشط'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-end">
                    <Button size="sm" onClick={() => save(u)} disabled={savingId === u.id || actionId === u.id}>
                      {savingId === u.id ? '...' : <><Save className="w-4 h-4 me-1" />حفظ</>}
                    </Button>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap justify-center gap-1.5 min-w-56">
                      <Button size="sm" variant="outline" onClick={() => setEditingId(editingId === u.id ? null : u.id)}
                        disabled={actionId === u.id} title="تعديل الاسم والصلاحيات">
                        <Pencil className="w-3.5 h-3.5 me-1" />تعديل
                      </Button>
                      {u.role !== 'admin' && u.id !== me?.id && (u.status === 'disabled' ? (
                        <Button size="sm" variant="outline" disabled={actionId === u.id || IS_PLATFORM}
                          onClick={() => actOnUser(u, 'enable')}>
                          <CheckCircle2 className="w-3.5 h-3.5 me-1" />تفعيل
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" disabled={actionId === u.id || IS_PLATFORM}
                          onClick={() => actOnUser(u, 'disable')}>
                          <Ban className="w-3.5 h-3.5 me-1" />إيقاف
                        </Button>
                      ))}
                      {u.role !== 'admin' && u.id !== me?.id && (
                        <Button size="sm" variant="destructive" disabled={actionId === u.id || IS_PLATFORM}
                          onClick={() => actOnUser(u, 'delete')}>
                          <Trash2 className="w-3.5 h-3.5 me-1" />حذف
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
      <p className="text-xs text-muted-foreground">الأدمن يملك صلاحيات كاملة تلقائياً ويتجاوز كل القيود. المستخدم العادي يرى فقط بيانات المخزن المخصص له، واختيار «كل المخازن» يتيح له رؤية والعمل على كل المخازن دون صلاحيات الأدمن.</p>
    </div>
  );
}