import { Router } from 'express';
import { authRequired } from '../authMiddleware.js';
import { mongoData } from '../functions/mongoData.js';
import { getInventorySnapshot } from '../functions/getInventorySnapshot.js';
import { warehouseTransfer } from '../functions/warehouseTransfer.js';
import { seedItems } from '../functions/seedItems.js';

const router = Router();

const handlers = {
  mongoData,
  getInventorySnapshot,
  warehouseTransfer,
  seedItems,
};

router.post('/:name', authRequired, async (req, res) => {
  try {
    const handler = handlers[req.params.name];
    if (!handler) return res.status(404).json({ error: 'Unknown function: ' + req.params.name });
    const result = await handler(req.db, req.user, req.body || {});
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message || String(e) });
  }
});

export default router;