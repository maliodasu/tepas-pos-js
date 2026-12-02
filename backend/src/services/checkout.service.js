import { prisma } from '../db.js';
import { generateQrisPayload } from './qris.service.js';
import { printOrderTickets } from './printer.service.js';

export async function processCheckout(payload) {
  const { customerName, orderType, tableNo, paymentMethod, items, shiftId } = payload;

  if (!items || items.length === 0) {
    throw new Error('Keranjang belanja masih kosong');
  }

  const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
  const invoiceNo = `INV-${Date.now()}`;
  const isCash = paymentMethod === 'CASH';
  const paymentStatus = isCash ? 'PAID' : 'PENDING';
  const qrisPayload = !isCash ? await generateQrisPayload(invoiceNo, totalAmount) : null;

  const transaction = await prisma.transaction.create({
    data: {
      invoiceNo,
      customerName: customerName || 'Pelanggan',
      orderType: orderType || 'DINE_IN',
      tableNo: tableNo || null,
      totalAmount,
      paymentMethod,
      paymentStatus,
      qrisPayload,
      shiftId: shiftId || null,
      details: {
        create: items.map((item) => ({
          productName: item.productName,
          qty: item.qty,
          unitPrice: item.unitPrice,
          modifiersText: item.modifiersText || '',
          subtotal: item.subtotal
        }))
      },
      ...(isCash ? { kitchenTicket: { create: { status: 'WAITING' } } } : {})
    },
    include: {
      details: true,
      kitchenTicket: true
    }
  });

  if (isCash) {
    printOrderTickets(transaction);
  }

  return transaction;
}

export async function confirmQrisPayment(invoiceNo) {
  const existing = await prisma.transaction.findUnique({
    where: { invoiceNo },
    include: { details: true, kitchenTicket: true }
  });

  if (!existing) throw new Error('Invoice tidak ditemukan');
  if (existing.paymentStatus === 'PAID') return existing;

  const updated = await prisma.transaction.update({
    where: { invoiceNo },
    data: {
      paymentStatus: 'PAID',
      kitchenTicket: { create: { status: 'WAITING' } }
    },
    include: { details: true, kitchenTicket: true }
  });

  printOrderTickets(updated);
  return updated;
}
