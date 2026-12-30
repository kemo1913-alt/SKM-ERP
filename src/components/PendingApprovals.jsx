import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useToast } from '@/components/ui/use-toast';
import { WAREHOUSES } from '@/lib/warehouses';
import { UserCheck, UserX, Clock } from 'lucide-react';

const TH = "[&_th]:bg-muted [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground";

export const PERMS = [
  { key: 'perm_issue', label: 'صرف' },
  { key: 'perm_receipt', label: 'استلام' },
  { key: 'perm_transfer_internal', label: 'نقل داخلي' },
  { key: 'perm_transfer_external', label: 'نقل بين المخازن' },
  { key: 'perm_export', label: 'تصدير Excel' },
];

const initDraft = (u) => ({
  role: 'user',
  warehouse: '',
  perm_issue: false,
  perm_receipt: false,
  perm_transfer_internal: false,
  perm_transfer_external: false,
  perm_export: false,
});

export default function PendingApprovals() {
  const { toast } = useToast();
  const [requests, setRequests] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    try {
      const list = await base44.users.pending();
      setRequests(Array.isArray(list) ? list : []);
    } catch { setRequests([]); }
  };
  useEffect(() => { load(); }, []);

  const draftOf = (u) => drafts[u.id] || initDraft(u);
  const setField = (u, k, v) => setDrafts((d) => ({ ...d, [u.id]: { ...draftOf(u), [k]: v } }));

  const approve = async (u) => {
    setBusyId(u.id);
    try {
      await base44.users.approve(u.id, draftOf(u));
      toast({ title: 'تم اعتماد الحساب', description: u.email });
      setDrafts((d) => { const n = { ...d }; delete n[u.id]; return n; });
      load();
    } catch (e) {
      toast({ title: 'تعذر الاعتماد', description: String(e.message || e), variant: 'destructive' });
    } finally { setBusyId(null); }
  };

  const reject = async (u) => {
    setBusyId(u.id);
    try {
      await base44.users.reject(u.id);
      toast({ title: 'تم رفض الطلب', description: u.email });
      load();
    } catch (e) {
      toast({ title: 'تعذر الرفض', description: String(e.message || e), variant: 'destructive' });
    } finally { setBusyId(null); }
  };

  return (
    <Card className="rounded-xl border-border shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
        <Clock className="w-4 h-4 text-amber-500" />
        <h2 className="font-semibold">طلبات الحسابات المعلقة</h2>
        <Badge variant={requests.length ? 'default' : 'secondary'}>{requests.length}</Badge>
        <span className="text-xs text-muted-foreground ms-auto">حدد المخزن والصلاحيات ثم اعتمد الطلب</span>
      </div>
      <Table>
        <TableHeader className={TH}>
          <TableRow>
            <TableHead>البريد</TableHead>
            <TableHead>تاريخ الطلب</TableHead>
            <TableHead>الصلاحية</TableHead>
            <TableHead>المخزن</TableHead>
            {PERMS.map((p) => <TableHead key={p.key} className="text-center">{p.label}</TableHead>)}
            <TableHead className="text-end">إجراء</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.length === 0 ? (
            <TableRow><TableCell colSpan={5 + PERMS.length} className="text-center text-muted-foreground py-8">لا توجد طلبات معلقة</TableCell></TableRow>
          ) : requests.map((u) => {
            const d = draftOf(u);
            const canApprove = d.role === 'admin' || Boolean(d.warehouse);
            return (
              <TableRow key={u.id} className="even:bg-muted/60 align-middle">
                <TableCell className="font-medium">{u.email}</TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap">
                  {u.created_date ? new Date(u.created_date).toLocaleString('ar') : '-'}
                </TableCell>
                <TableCell>
                  <Select value={d.role} onValueChange={(v) => setField(u, 'role', v)}>
                    <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">مستخدم</SelectItem>
                      <SelectItem value="admin">أدمن</SelectItem>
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
                <TableCell className="text-end whitespace-nowrap">
                  <Button size="sm" className="me-2" onClick={() => approve(u)} disabled={busyId === u.id || !canApprove}>
                    <UserCheck className="w-4 h-4 me-1" />اعتماد
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => reject(u)} disabled={busyId === u.id}>
                    <UserX className="w-4 h-4 me-1" />رفض
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}