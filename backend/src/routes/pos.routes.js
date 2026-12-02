import { Router } from 'express';
import { prisma } from '../db.js';
import { processCheckout } from '../services/checkout.service.js';

const router = Router();

router.post('/checkout', async (req, res) => {
  try {
    const trx = await processCheckout(req.body);
    res.json(trx);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/transactions', async (req, res) => {
  const list = await prisma.transaction.findMany({
    orderBy: { createdAt: 'desc' },
    take: 20,
    include: { details: true }
  });
  res.json(list);
});

export default router;
