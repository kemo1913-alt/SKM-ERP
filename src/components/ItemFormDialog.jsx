import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { mongoEntities } from '@/lib/mongoEntities';
import { WAREHOUSES, SUBINVS } from '@/lib/warehouses';
import { useToast } from '@/components/ui/use-toast';

<<<<<<< HEAD
const empty = { code: '', description: '', locator: '', subinv: 'Zone 1', category: '', uom: '', warehouse: 'SK02', total: 0, min_qty: 0, expiry_date: '', lot_number: '' };
=======
const empty = { code: '', description: '', locator: '', subinv: 'Zone 1', category: '', uom: '', warehouse: 'SK02', total: 0, min_qty: 0 };
>>>>>>> 9073798e6b4fbdaae11f27f57cdd46e6f60fb2d0

export default function ItemFormDialog({ open, onOpenChange, item, onSaved }) {
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setForm(item ? { ...item, total: item.total || 0, min_qty: item.min_qty || 0 } : empty);
  }, [item, open]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    if (!form.code?.trim()) {
      toast({ title: 'الكود مطلوب', variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, total: Number(form.total) || 0, min_qty: Number(form.min_qty) || 0 };
      const saved = item
        ? await mongoEntities.Item.update(item.id, payload)
        : await mongoEntities.Item.create(payload);
      toast({ title: item ? 'تم تعديل الصنف' : 'تم إضافة الصنف' });
      onSaved?.(saved || { ...(item || {}), ...payload });
      onOpenChange(false);
    } catch (e) {
      toast({ title: 'حدث خطأ', description: String(e.message || e), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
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
              <SelectContent>
                {SUBINVS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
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
          <Field label="الحد الأدنى"><Input type="number" value={form.min_qty} onChange={(e) => set('min_qty', e.target.value)} /></Field>
<<<<<<< HEAD
          <Field label="تاريخ الصلاحية"><Input type="date" value={form.expiry_date || ''} onChange={(e) => set('expiry_date', e.target.value)} /></Field>
          <Field label="(Lot)"><Input value={form.lot_number || ''} onChange={(e) => set('lot_number', e.target.value)} /></Field>
=======
>>>>>>> 9073798e6b4fbdaae11f27f57cdd46e6f60fb2d0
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