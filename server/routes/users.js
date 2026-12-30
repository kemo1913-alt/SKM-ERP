import { Router } from 'express';
import { newId, strip } from '../helpers.js';
import { authRequired } from '../authMiddleware.js';

const router = Router();
const PERM_FIELDS = [
  'perm_issue', 'perm_receipt', 'perm_transfer_internal', 'perm_transfer_external', 'perm_export','perm_import',
];
const ADMIN_FIELDS = ['full_name', 'role', 'warehouse', ...PERM_FIELDS];
const ACTIVE_FILTER = { $or: [{ status: 'active' }, { status: { $exists: false } }] };
const MANAGED_FILTER = { $or: [{ status: 'active' }, { status: 'disabled' }, { status: { $exists: false } }] };
const PROJ = { projection: { password_hash: 0, otp_code: 0, reset_token: 0, otp_expires: 0, reset_expires: 0 } };

// Validate token before examining the admin role.
router.use(authRequired);
router.use((req, res, next) => {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'الأدمن فقط' });
  next();
});

router.get('/', async (req, res) => {
  try {
    const users = await req.db.collection('User').find(MANAGED_FILTER, PROJ).toArray();
    res.json(users.map(strip));
  } catch (e) {
    res.status(500).json({ error: 'تعذر عرض المستخدمين' });
  }
});

router.get('/pending', async (req, res) => {
  try {
    const users = await req.db.collection('User').find({ status: 'pending' }, PROJ)
      .sort({ created_date: 1 }).toArray();
    res.json(users.map(strip));
  } catch (e) {
    res.status(500).json({ error: 'تعذر عرض الطلبات' });
  }
});

router.post('/:id/approve', async (req, res) => {
  try {
    const body = req.body || {};
    const role = body.role === 'admin' ? 'admin' : 'user';
    const warehouse = typeof body.warehouse === 'string' ? body.warehouse.trim() : '';
    if (role !== 'admin' && !warehouse) return res.status(400).json({ error: 'حدد المخزن قبل الاعتماد' });
    const data = {
      status: 'active', is_verified: true, role, warehouse,
      approved_date: new Date().toISOString(),
      approved_by_name: req.user.full_name || req.user.email || '',
    };
    for (const k of PERM_FIELDS) data[k] = body[k] === true;
    const result = await req.db.collection('User').updateOne(
      { id: req.params.id, status: 'pending' }, { $set: data, $unset: { otp_code: '', otp_expires: '' } }
    );
    if (!result.matchedCount) return res.status(404).json({ error: 'لا يوجد طلب تسجيل معلق لهذا المستخدم' });
    const updated = await req.db.collection('User').findOne({ id: req.params.id }, PROJ);
    res.json(strip(updated));
  } catch (e) {
    res.status(500).json({ error: 'تعذر اعتماد المستخدم' });
  }
});

router.post('/:id/reject', async (req, res) => {
  try {
    const result = await req.db.collection('User').updateOne(
      { id: req.params.id, status: 'pending' },
      { $set: {
        status: 'rejected', is_verified: false,
        rejected_date: new Date().toISOString(),
        rejected_by_name: req.user.full_name || req.user.email || '',
        rejected_reason: typeof req.body?.reason === 'string' ? req.body.reason : '',
      }, $unset: { otp_code: '', otp_expires: '' } }
    );
    if (!result.matchedCount) return res.status(404).json({ error: 'لا يوجد طلب تسجيل معلق لهذا المستخدم' });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'تعذر رفض الطلب' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const body = req.body || {};
    const data = {};
    for (const k of ADMIN_FIELDS) if (k in body) data[k] = body[k];
    if (!Object.keys(data).length) return res.status(400).json({ error: 'لا توجد بيانات' });
    const result = await req.db.collection('User').updateOne(
      { id: req.params.id, ...MANAGED_FILTER }, { $set: data }
    );
    if (!result.matchedCount) return res.status(404).json({ error: 'المستخدم النشط غير موجود' });
    const updated = await req.db.collection('User').findOne({ id: req.params.id }, PROJ);
    res.json(strip(updated));
  } catch (e) {
    res.status(500).json({ error: 'تعذر تعديل المستخدم' });
  }
});


// Disable access without deleting user history. Existing tokens stop working
// because authRequired reloads account status from MongoDB on every request.
router.post('/:id/disable', async (req, res) => {
  try {
    if (req.params.id === req.user.id) return res.status(400).json({ error: 'لا يمكنك إيقاف حسابك الشخصي' });
    const result = await req.db.collection('User').updateOne(
      { id: req.params.id, role: { $ne: 'admin' }, ...ACTIVE_FILTER },
      { $set: { status: 'disabled', disabled_date: new Date().toISOString(), disabled_by: req.user.id } }
    );
    if (!result.matchedCount) return res.status(404).json({ error: 'المستخدم غير موجود أو لا يمكن إيقافه' });
    res.json({ ok: true, status: 'disabled' });
  } catch (e) {
    res.status(500).json({ error: 'تعذر إيقاف الحساب' });
  }
});

router.post('/:id/enable', async (req, res) => {
  try {
    const result = await req.db.collection('User').updateOne(
      { id: req.params.id, role: { $ne: 'admin' }, status: 'disabled' },
      { $set: { status: 'active' }, $unset: { disabled_date: '', disabled_by: '' } }
    );
    if (!result.matchedCount) return res.status(404).json({ error: 'الحساب غير موقوف أو غير موجود' });
    res.json({ ok: true, status: 'active' });
  } catch (e) {
    res.status(500).json({ error: 'تعذر إعادة تفعيل الحساب' });
  }
});

// Delete only the User account, not warehouse transactions or audit history.
// Prevent accidental deletion of administrator accounts.
router.delete('/:id', async (req, res) => {
  try {
    if (req.params.id === req.user.id) return res.status(400).json({ error: 'لا يمكنك حذف حسابك الشخصي' });
    const result = await req.db.collection('User').deleteOne({
      id: req.params.id,
      role: { $ne: 'admin' },
    });
    if (!result.deletedCount) return res.status(404).json({ error: 'المستخدم غير موجود أو لا يمكن حذفه' });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'تعذر حذف الحساب' });
  }
});

// Existing invite feature retained, but invitation token delivery needs a
// proper email service before production deployment.
router.post('/invite', async (req, res) => {
  try {
    const { email, role } = req.body || {};
    if (typeof email !== 'string' || !email.trim()) return res.status(400).json({ error: 'البريد مطلوب' });
    const emailLc = email.trim().toLowerCase();
    const db = req.db;
    if (await db.collection('User').findOne({ email: emailLc })) {
      return res.status(400).json({ error: 'البريد مستخدم بالفعل' });
    }
    const token = newId() + newId();
    await db.collection('User').insertOne({
      id: newId(), email: emailLc, full_name: '', role: role === 'admin' ? 'admin' : 'user',
      warehouse: '', status: 'active', is_verified: false, reset_token: token,
      reset_expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      created_date: new Date().toISOString(),
    });
    // TODO: send invitation link to user by email; never expose token via API.
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'تعذر إنشاء الدعوة' });
  }
});

export default router;
