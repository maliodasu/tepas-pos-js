import { Router } from 'express';
import { confirmQrisPayment } from '../services/checkout.service.js';

const router = Router();

router.post('/qris', async (req, res) => {
  try {
    const { invoiceNo } = req.body;
    const trx = await confirmQrisPayment(invoiceNo);
    res.json({ message: 'Pembayaran QRIS terkonfirmasi', transaction: trx });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
