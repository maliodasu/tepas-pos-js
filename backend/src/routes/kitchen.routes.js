import { Router } from 'express';
import { prisma } from '../db.js';

const router = Router();

router.get('/', async (req, res) => {
  const tickets = await prisma.kitchenTicket.findMany({
    where: { status: { in: ['WAITING', 'PREPARING'] } },
    include: {
      transaction: { include: { details: true } }
    },
    orderBy: { createdAt: 'asc' }
  });
  res.json(tickets);
});

router.patch('/:id/status', async (req, res) => {
  const { status } = req.body;
  const ticket = await prisma.kitchenTicket.update({
    where: { id: Number(req.params.id) },
    data: { status }
  });
  res.json(ticket);
});

export default router;
