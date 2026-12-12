import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.ts';

const router = Router();

const subscribeSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
});

router.post('/', (req, res) => {
  const parsed = subscribeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid email' });
    return;
  }

  const existing = db
    .prepare('SELECT id FROM newsletter_subscribers WHERE email = ?')
    .get(parsed.data.email);

  if (existing) {
    res.json({ message: 'You are already subscribed to the LUMI Journal.' });
    return;
  }

  db.prepare('INSERT INTO newsletter_subscribers (email) VALUES (?)').run(parsed.data.email);
  res.status(201).json({ message: 'Welcome to LUMI STORE. Your private preview invitation is confirmed.' });
});

export default router;
