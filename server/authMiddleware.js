import jwt from 'jsonwebtoken';
import { strip } from './helpers.js';

const SECRET = process.env.JWT_SECRET || 'local-dev-secret';

// Accounts created before approval existed have no `status` field; they are
// treated as active so existing users and the admin keep working.
export const accountStatus = (user) => user?.status || 'active';
export const isApproved = (user) => accountStatus(user) === 'active';

export function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, SECRET, { expiresIn: '30d' });
}

export async function authRequired(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    const payload = jwt.verify(token, SECRET);
    const user = await req.db.collection('User').findOne(
      { id: payload.id },
      { projection: { password_hash: 0, otp_code: 0, reset_token: 0 } }
    );
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    // Pending or rejected accounts get no session and no API access.
    if (!isApproved(user)) {
      return res.status(403).json({
        error: accountStatus(user) === 'rejected'
          ? 'تم رفض طلب حسابك، تواصل مع الإدارة'
          : 'حسابك بانتظار موافقة الإدارة',
        status: accountStatus(user),
      });
    }
    req.user = strip(user);
    next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}