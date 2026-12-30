import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { newId, strip } from '../helpers.js';
import { authRequired, signToken } from '../authMiddleware.js';

const router = Router();
const RESET_TTL = 60 * 60 * 1000;
const genToken = () => newId() + newId();

// A new user requests access. Only an admin can approve access.
router.post('/register', async (req, res) => {
  try {
    const { email, password, full_name } = req.body || {};
    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({ error: 'البريد وكلمة المرور مطلوبان' });
    }
    if (password.length < 8) return res.status(400).json({ error: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل' });
    const emailLc = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLc)) {
      return res.status(400).json({ error: 'البريد الإلكتروني غير صحيح' });
    }
    const db = req.db;
    const existing = await db.collection('User').findOne({ email: emailLc });
    if (existing) return res.status(400).json({ error: 'البريد مستخدم بالفعل' });

    await db.collection('User').insertOne({
      id: newId(),
      email: emailLc,
      full_name: typeof full_name === 'string' ? full_name.trim() : '',
      role: 'user',
      warehouse: '',
      status: 'pending',
      // Existing login checks this field; it becomes true on admin approval.
      is_verified: false,
      perm_issue: false,
      perm_receipt: false,
      perm_transfer_internal: false,
      perm_transfer_external: false,
      perm_export: false,
      password_hash: await bcrypt.hash(password, 10),
      created_date: new Date().toISOString(),
    });
    return res.status(201).json({ ok: true, pending: true, status: 'pending', message: 'تم إرسال طلب التسجيل، وفي انتظار موافقة الإدارة' });
  } catch (e) {
    if (e?.code === 11000) return res.status(400).json({ error: 'البريد مستخدم بالفعل' });
    return res.status(500).json({ error: 'تعذر إنشاء طلب التسجيل' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'البريد وكلمة المرور مطلوبان' });
    }
    const user = await req.db.collection('User').findOne({ email: email.trim().toLowerCase() });
    if (!user || !user.password_hash) return res.status(401).json({ error: 'بيانات الدخول غير صحيحة' });
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'بيانات الدخول غير صحيحة' });
    const status = user.status || 'active';
    if (status === 'pending') return res.status(403).json({ error: 'حسابك بانتظار موافقة الإدارة' });
    if (status === 'rejected') return res.status(403).json({ error: 'تم رفض طلب حسابك، تواصل مع الإدارة' });
    if (status !== 'active' || !user.is_verified) {
      return res.status(403).json({ error: 'الحساب غير مفعل' });
    }
    return res.json({ access_token: signToken(user), user: strip(user) });
  } catch (e) {
    return res.status(500).json({ error: 'تعذر تسجيل الدخول' });
  }
});

router.get('/me', authRequired, async (req, res) => {
  res.json(req.user);
});

// Existing password reset flow is retained. Its token must be delivered to the
// actual mailbox before production deployment (not returned to the browser).
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body || {};
    if (typeof email !== 'string') return res.status(400).json({ error: 'البريد مطلوب' });
    const user = await req.db.collection('User').findOne({ email: email.trim().toLowerCase() });
    if (user) {
      const token = genToken();
      await req.db.collection('User').updateOne(
        { id: user.id },
        { $set: { reset_token: token, reset_expires: new Date(Date.now() + RESET_TTL) } }
      );
      // TODO: deliver reset link to the account owner using a trusted email service.
      // Never print or return the token in production.
    }
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'تعذر معالجة الطلب' });
  }
});

router.post('/reset-password', async (req, res) => {
  try {
    const { resetToken, newPassword } = req.body || {};
    if (typeof resetToken !== 'string' || !resetToken || typeof newPassword !== 'string' || newPassword.length < 8) {
      return res.status(400).json({ error: 'الرابط أو كلمة المرور غير صالحين' });
    }
    const user = await req.db.collection('User').findOne({
      reset_token: resetToken,
      reset_expires: { $gt: new Date() },
    });
    if (!user) return res.status(400).json({ error: 'رابط غير صالح أو منتهي' });
    await req.db.collection('User').updateOne(
      { id: user.id, reset_token: resetToken },
      { $set: { password_hash: await bcrypt.hash(newPassword, 10) }, $unset: { reset_token: '', reset_expires: '' } }
    );
    // Password reset must never approve a pending account.
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'تعذر تغيير كلمة المرور' });
  }
});

router.post('/change-password', authRequired, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || newPassword.length < 8) {
      return res.status(400).json({ error: 'كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل' });
    }
    const user = await req.db.collection('User').findOne({ id: req.user.id });
    if (!user || !user.password_hash) return res.status(401).json({ error: 'لا توجد كلمة مرور حالية' });
    if (!(await bcrypt.compare(currentPassword, user.password_hash))) {
      return res.status(401).json({ error: 'كلمة المرور الحالية غير صحيحة' });
    }
    await req.db.collection('User').updateOne({ id: user.id }, {
      $set: { password_hash: await bcrypt.hash(newPassword, 10) },
    });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'تعذر تغيير كلمة المرور' });
  }
});

export default router;
