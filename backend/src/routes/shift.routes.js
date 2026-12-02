import { Router } from 'express';
import { prisma } from '../db.js';

const router = Router();

router.get('/active', async (req, res) => {
  const activeShift = await prisma.cashierShift.findFirst({
    where: { status: 'OPEN' },
    include: { transactions: true }
  });
  res.json(activeShift);
});

router.post('/open', async (req, res) => {
  const { cashierName, openingCash } = req.body;
  const shift = await prisma.cashierShift.create({
    data: { cashierName: cashierName || 'Kasir 1', openingCash: Number(openingCash) || 0 }
  });
  res.json(shift);
});

router.post('/close/:id', async (req, res) => {
  const { closingCash } = req.body;
  const shift = await prisma.cashierShift.update({
    where: { id: Number(req.params.id) },
    data: { status: 'CLOSED', closingCash: Number(closingCash), closedAt: new Date() }
  });
  res.json(shift);
});

export default router;
