import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import 'dotenv/config';

import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/product.routes.js';
import shiftRoutes from './routes/shift.routes.js';
import posRoutes from './routes/pos.routes.js';
import kitchenRoutes from './routes/kitchen.routes.js';
import webhookRoutes from './routes/webhook.routes.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// 1. Daftarkan seluruh API Backend
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/shifts', shiftRoutes);
app.use('/api/pos', posRoutes);
app.use('/api/kitchen', kitchenRoutes);
app.use('/api/webhooks', webhookRoutes);

// 2. Sajikan Frontend React (jika folder frontend/dist sudah di-build)
const frontendDistPath = path.join(import.meta.dirname, '../../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));

  app.get(/.*/, (req, res) => {
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server CoffeeShop POS (ESM) berjalan di port ${PORT}`);
});
