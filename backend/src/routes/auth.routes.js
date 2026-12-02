import { Router } from 'express';

const router = Router();

router.post('/login', (req, res) => {
  res.json({ user: { name: 'Barista Admin', role: 'ADMIN' }, token: 'mvp-dev-token' });
});

export default router;
