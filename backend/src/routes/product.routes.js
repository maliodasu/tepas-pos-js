import { Router } from 'express';
import { prisma } from '../db.js';

const router = Router();

router.get('/', async (req, res) => {
  const categories = await prisma.category.findMany({
    include: {
      products: {
        include: {
          modifierGroups: { include: { modifiers: true } }
        }
      }
    }
  });
  res.json(categories);
});

router.post('/', async (req, res) => {
  const { name, price, categoryId } = req.body;
  const product = await prisma.product.create({
    data: { name, price: Number(price), categoryId: Number(categoryId) }
  });
  res.json(product);
});

export default router;
