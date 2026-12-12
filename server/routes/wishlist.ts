import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.ts';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.ts';
import { formatProduct, type ProductRow } from './products.ts';

const router = Router();

function getUserWishlist(userId: number) {
  const rows = db
    .prepare(
      `SELECT p.* FROM wishlist_items w
       JOIN products p ON w.product_id = p.id
       WHERE w.user_id = ?
       ORDER BY w.created_at DESC`
    )
    .all(userId) as unknown as ProductRow[];
  return rows.map((r) => formatProduct(r));
}

router.get('/', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ items: getUserWishlist(req.user!.userId) });
});

router.post('/toggle', requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = z.object({ productId: z.number().int().positive() }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid productId is required' });
    return;
  }

  const product = db.prepare('SELECT id FROM products WHERE id = ?').get(parsed.data.productId);
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }

  const existing = db
    .prepare('SELECT id FROM wishlist_items WHERE user_id = ? AND product_id = ?')
    .get(req.user!.userId, parsed.data.productId) as { id: number } | undefined;

  if (existing) {
    db.prepare('DELETE FROM wishlist_items WHERE id = ?').run(existing.id);
  } else {
    db.prepare('INSERT INTO wishlist_items (user_id, product_id) VALUES (?, ?)').run(
      req.user!.userId,
      parsed.data.productId
    );
  }

  res.json({ items: getUserWishlist(req.user!.userId), wished: !existing });
});

router.post('/sync', requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = z.object({ productIds: z.array(z.number().int().positive()) }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid wishlist sync payload' });
    return;
  }

  const insertStmt = db.prepare('INSERT OR IGNORE INTO wishlist_items (user_id, product_id) VALUES (?, ?)');
  for (const productId of parsed.data.productIds) {
    const exists = db.prepare('SELECT id FROM products WHERE id = ?').get(productId);
    if (exists) {
      insertStmt.run(req.user!.userId, productId);
    }
  }

  res.json({ items: getUserWishlist(req.user!.userId) });
});

export default router;
