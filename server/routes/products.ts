import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.ts';
import { requireAuth, requireAdmin, type AuthenticatedRequest } from '../middleware/auth.ts';

const router = Router();

export interface ProductRow {
  id: number;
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

export function formatProduct(row: ProductRow, ratingStats?: { avgRating: number; reviewCount: number }) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price,
    originalPrice: row.original_price,
    images: JSON.parse(row.images) as string[],
    category: row.category,
    sizes: JSON.parse(row.sizes) as string[],
    colors: JSON.parse(row.colors) as Array<{ name: string; hex: string }>,
    stockQuantity: row.stock_quantity,
    sku: row.sku,
    isNewArrival: Boolean(row.is_new_arrival),
    isBestSeller: Boolean(row.is_best_seller),
    isFeatured: Boolean(row.is_featured),
    createdAt: row.created_at,
    avgRating: ratingStats ? Number(ratingStats.avgRating.toFixed(1)) : 0,
    reviewCount: ratingStats ? ratingStats.reviewCount : 0,
  };
}

function getRatingStatsMap(): Map<number, { avgRating: number; reviewCount: number }> {
  const rows = db
    .prepare(
      `SELECT product_id, COALESCE(AVG(rating), 0) as avg_rating, COUNT(*) as review_count FROM reviews GROUP BY product_id`
    )
    .all() as Array<{ product_id: number; avg_rating: number; review_count: number }>;
  const map = new Map<number, { avgRating: number; reviewCount: number }>();
  for (const r of rows) {
    map.set(r.product_id, { avgRating: r.avg_rating, reviewCount: r.review_count });
  }
  return map;
}

router.get('/', (req, res) => {
  const {
    category,
    search,
    minPrice,
    maxPrice,
    size,
    color,
    sort,
    offer,
    newArrivals,
    bestSellers,
    featured,
  } = req.query;

  const conditions: string[] = [];
  const params: Array<string | number> = [];

  if (category && typeof category === 'string' && category !== 'All') {
    conditions.push('category = ?');
    params.push(category);
  }

  if (search && typeof search === 'string' && search.trim()) {
    const term = `%${search.trim().toLowerCase()}%`;
    conditions.push('(LOWER(name) LIKE ? OR LOWER(description) LIKE ? OR LOWER(sku) LIKE ?)');
    params.push(term, term, term);
  }

  if (minPrice && !Number.isNaN(Number(minPrice))) {
    conditions.push('price >= ?');
    params.push(Number(minPrice));
  }

  if (maxPrice && !Number.isNaN(Number(maxPrice))) {
    conditions.push('price <= ?');
    params.push(Number(maxPrice));
  }

  if (offer === 'true') {
    conditions.push('original_price IS NOT NULL AND original_price > price');
  }

  if (newArrivals === 'true') {
    conditions.push('is_new_arrival = 1');
  }

  if (bestSellers === 'true') {
    conditions.push('is_best_seller = 1');
  }

  if (featured === 'true') {
    conditions.push('is_featured = 1');
  }

  let orderBy = 'created_at DESC';
  if (sort === 'price_asc') orderBy = 'price ASC';
  else if (sort === 'price_desc') orderBy = 'price DESC';
  else if (sort === 'newest') orderBy = 'created_at DESC';

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db.prepare(`SELECT * FROM products ${whereClause} ORDER BY ${orderBy}`).all(...params) as unknown as ProductRow[];

  const ratingsMap = getRatingStatsMap();
  let products = rows.map((row) => formatProduct(row, ratingsMap.get(row.id)));

  if (size && typeof size === 'string' && size !== 'All') {
    products = products.filter((p) => p.sizes.includes(size));
  }

  if (color && typeof color === 'string' && color !== 'All') {
    const cLower = color.toLowerCase();
    products = products.filter((p) => p.colors.some((c) => c.name.toLowerCase().includes(cLower)));
  }

  res.json({ products });
});

router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid product ID' });
    return;
  }

  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as ProductRow | undefined;
  if (!row) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }

  const ratingsMap = getRatingStatsMap();
  const product = formatProduct(row, ratingsMap.get(row.id));

  const reviews = db
    .prepare(
      `SELECT id, product_id as productId, user_id as userId, author_name as authorName, rating, title, comment, created_at as createdAt
       FROM reviews WHERE product_id = ? ORDER BY created_at DESC`
    )
    .all(id);

  const relatedRows = db
    .prepare('SELECT * FROM products WHERE category = ? AND id != ? ORDER BY is_featured DESC, created_at DESC LIMIT 4')
    .all(row.category, id) as unknown as ProductRow[];
  const related = relatedRows.map((r) => formatProduct(r, ratingsMap.get(r.id)));

  res.json({ product, reviews, related });
});

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(2, 'Review title is required').max(100),
  comment: z.string().trim().min(5, 'Review comment must be at least 5 characters').max(1000),
});

router.post('/:id/reviews', requireAuth, (req: AuthenticatedRequest, res) => {
  const productId = Number(req.params.id);
  const product = db.prepare('SELECT id FROM products WHERE id = ?').get(productId);
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }

  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid review data' });
    return;
  }

  const user = db
    .prepare('SELECT first_name, last_name FROM users WHERE id = ?')
    .get(req.user!.userId) as { first_name: string; last_name: string };

  const authorName = `${user.first_name} ${user.last_name}`;
  const result = db
    .prepare(
      `INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment) VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(productId, req.user!.userId, authorName, parsed.data.rating, parsed.data.title, parsed.data.comment);

  const review = db
    .prepare(
      `SELECT id, product_id as productId, user_id as userId, author_name as authorName, rating, title, comment, created_at as createdAt
       FROM reviews WHERE id = ?`
    )
    .get(Number(result.lastInsertRowid));

  res.status(201).json({ review });
});

const productUpsertSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required').max(140),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
  price: z.number().positive('Price must be positive'),
  originalPrice: z.number().positive().nullable().optional(),
  images: z.array(z.string().trim().min(1)).min(1, 'At least one product image is required'),
  category: z.enum(["Women's Clothing", "Men's Clothing", 'Shoes', 'Bags', 'Accessories']),
  sizes: z.array(z.string().trim().min(1)).min(1, 'At least one size is required'),
  colors: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        hex: z.string().trim().regex(/^#[0-9A-Fa-f]{6}$/, 'Valid hex color required'),
      })
    )
    .min(1, 'At least one color is required'),
  stockQuantity: z.number().int().min(0, 'Stock cannot be negative'),
  sku: z.string().trim().min(2, 'SKU is required').max(50),
  isNewArrival: z.boolean().optional().default(false),
  isBestSeller: z.boolean().optional().default(false),
  isFeatured: z.boolean().optional().default(false),
});

router.post('/admin', requireAuth, requireAdmin, (req, res) => {
  const parsed = productUpsertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product data' });
    return;
  }

  const data = parsed.data;
  const existingSku = db.prepare('SELECT id FROM products WHERE sku = ?').get(data.sku);
  if (existingSku) {
    res.status(409).json({ error: 'A product with this SKU already exists' });
    return;
  }

  const result = db
    .prepare(
      `INSERT INTO products (
        name, description, price, original_price, images, category, sizes, colors,
        stock_quantity, sku, is_new_arrival, is_best_seller, is_featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.name,
      data.description,
      data.price,
      data.originalPrice ?? null,
      JSON.stringify(data.images),
      data.category,
      JSON.stringify(data.sizes),
      JSON.stringify(data.colors),
      data.stockQuantity,
      data.sku,
      data.isNewArrival ? 1 : 0,
      data.isBestSeller ? 1 : 0,
      data.isFeatured ? 1 : 0
    );

  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(result.lastInsertRowid)) as unknown as ProductRow;
  res.status(201).json({ product: formatProduct(row) });
});

router.put('/admin/:id', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as ProductRow | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }

  const parsed = productUpsertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product data' });
    return;
  }

  const data = parsed.data;
  const skuConflict = db.prepare('SELECT id FROM products WHERE sku = ? AND id != ?').get(data.sku, id);
  if (skuConflict) {
    res.status(409).json({ error: 'Another product already uses this SKU' });
    return;
  }

  db.prepare(
    `UPDATE products SET
      name = ?, description = ?, price = ?, original_price = ?, images = ?,
      category = ?, sizes = ?, colors = ?, stock_quantity = ?, sku = ?,
      is_new_arrival = ?, is_best_seller = ?, is_featured = ?
     WHERE id = ?`
  ).run(
    data.name,
    data.description,
    data.price,
    data.originalPrice ?? null,
    JSON.stringify(data.images),
    data.category,
    JSON.stringify(data.sizes),
    JSON.stringify(data.colors),
    data.stockQuantity,
    data.sku,
    data.isNewArrival ? 1 : 0,
    data.isBestSeller ? 1 : 0,
    data.isFeatured ? 1 : 0,
    id
  );

  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as unknown as ProductRow;
  res.json({ product: formatProduct(updated) });
});

router.delete('/admin/:id', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }

  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  res.json({ message: 'Product deleted successfully' });
});

export default router;
