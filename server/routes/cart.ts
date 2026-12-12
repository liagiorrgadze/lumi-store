import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.ts';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.ts';
import { formatProduct, type ProductRow } from './products.ts';

const router = Router();

interface CartItemRow {
  id: number;
  user_id: number;
  product_id: number;
  size: string;
  color: string;
  quantity: number;
  p_id: number;
  name: string;
  description: string;
  price: number;
  original_price: number | null;
  images: string;
  category: string;
  sizes: string;
  colors: string;
  stock_quantity: number;
  sku: string;
  is_new_arrival: number;
  is_best_seller: number;
  is_featured: number;
  created_at: string;
}

function getUserCart(userId: number) {
  const rows = db
    .prepare(
      `SELECT c.id, c.user_id, c.product_id, c.size, c.color, c.quantity,
              p.id as p_id, p.name, p.description, p.price, p.original_price, p.images,
              p.category, p.sizes, p.colors, p.stock_quantity, p.sku,
              p.is_new_arrival, p.is_best_seller, p.is_featured, p.created_at
       FROM cart_items c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = ?
       ORDER BY c.created_at DESC`
    )
    .all(userId) as unknown as CartItemRow[];

  return rows.map((r) => {
    const productRow: ProductRow = {
      id: r.p_id,
      name: r.name,
      description: r.description,
      price: r.price,
      original_price: r.original_price,
      images: r.images,
      category: r.category,
      sizes: r.sizes,
      colors: r.colors,
      stock_quantity: r.stock_quantity,
      sku: r.sku,
      is_new_arrival: r.is_new_arrival,
      is_best_seller: r.is_best_seller,
      is_featured: r.is_featured,
      created_at: r.created_at,
    };
    return {
      id: r.id,
      productId: r.product_id,
      size: r.size,
      color: r.color,
      quantity: r.quantity,
      product: formatProduct(productRow),
    };
  });
}

router.get('/', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ items: getUserCart(req.user!.userId) });
});

const addCartSchema = z.object({
  productId: z.number().int().positive(),
  size: z.string().trim().min(1),
  color: z.string().trim().min(1),
  quantity: z.number().int().min(1).max(20).default(1),
});

router.post('/', requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = addCartSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid cart item' });
    return;
  }

  const { productId, size, color, quantity } = parsed.data;
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId) as ProductRow | undefined;
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }

  const sizes = JSON.parse(product.sizes) as string[];
  const colors = JSON.parse(product.colors) as Array<{ name: string; hex: string }>;
  if (!sizes.includes(size)) {
    res.status(400).json({ error: `Size ${size} is unavailable for this product` });
    return;
  }
  if (!colors.some((c) => c.name === color)) {
    res.status(400).json({ error: `Color ${color} is unavailable for this product` });
    return;
  }
  if (product.stock_quantity <= 0) {
    res.status(400).json({ error: 'This product is currently out of stock' });
    return;
  }

  const existing = db
    .prepare('SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ? AND size = ? AND color = ?')
    .get(req.user!.userId, productId, size, color) as { id: number; quantity: number } | undefined;

  const newQty = (existing ? existing.quantity : 0) + quantity;
  if (newQty > product.stock_quantity) {
    res.status(400).json({
      error: `Only ${product.stock_quantity} unit(s) available in stock`,
    });
    return;
  }

  if (existing) {
    db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(newQty, existing.id);
  } else {
    db.prepare('INSERT INTO cart_items (user_id, product_id, size, color, quantity) VALUES (?, ?, ?, ?, ?)').run(
      req.user!.userId,
      productId,
      size,
      color,
      quantity
    );
  }

  res.status(201).json({ items: getUserCart(req.user!.userId) });
});

const updateCartSchema = z.object({
  quantity: z.number().int().min(1).max(20),
});

router.put('/:itemId', requireAuth, (req: AuthenticatedRequest, res) => {
  const itemId = Number(req.params.itemId);
  const parsed = updateCartSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid quantity' });
    return;
  }

  const cartItem = db
    .prepare('SELECT id, product_id FROM cart_items WHERE id = ? AND user_id = ?')
    .get(itemId, req.user!.userId) as { id: number; product_id: number } | undefined;

  if (!cartItem) {
    res.status(404).json({ error: 'Cart item not found' });
    return;
  }

  const product = db
    .prepare('SELECT stock_quantity FROM products WHERE id = ?')
    .get(cartItem.product_id) as { stock_quantity: number };

  if (parsed.data.quantity > product.stock_quantity) {
    res.status(400).json({ error: `Only ${product.stock_quantity} unit(s) available in stock` });
    return;
  }

  db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(parsed.data.quantity, itemId);
  res.json({ items: getUserCart(req.user!.userId) });
});

router.delete('/:itemId', requireAuth, (req: AuthenticatedRequest, res) => {
  const itemId = Number(req.params.itemId);
  db.prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?').run(itemId, req.user!.userId);
  res.json({ items: getUserCart(req.user!.userId) });
});

const syncCartSchema = z.object({
  items: z.array(addCartSchema),
});

router.post('/sync', requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = syncCartSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid cart sync payload' });
    return;
  }

  for (const item of parsed.data.items) {
    const product = db
      .prepare('SELECT stock_quantity, sizes, colors FROM products WHERE id = ?')
      .get(item.productId) as { stock_quantity: number; sizes: string; colors: string } | undefined;

    if (!product || product.stock_quantity <= 0) continue;
    const sizes = JSON.parse(product.sizes) as string[];
    const colors = JSON.parse(product.colors) as Array<{ name: string; hex: string }>;
    if (!sizes.includes(item.size) || !colors.some((c) => c.name === item.color)) continue;

    const existing = db
      .prepare('SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ? AND size = ? AND color = ?')
      .get(req.user!.userId, item.productId, item.size, item.color) as { id: number; quantity: number } | undefined;

    const cappedQty = Math.min(product.stock_quantity, (existing ? existing.quantity : 0) + item.quantity);
    if (existing) {
      db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(cappedQty, existing.id);
    } else {
      db.prepare('INSERT INTO cart_items (user_id, product_id, size, color, quantity) VALUES (?, ?, ?, ?, ?)').run(
        req.user!.userId,
        item.productId,
        item.size,
        item.color,
        cappedQty
      );
    }
  }

  res.json({ items: getUserCart(req.user!.userId) });
});

export default router;
