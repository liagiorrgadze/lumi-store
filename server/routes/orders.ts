import { Router } from 'express';
import { z } from 'zod';
import crypto from 'node:crypto';
import { CONFIG } from '../config.ts';
import { db } from '../db.ts';
import { optionalAuth, requireAdmin, requireAuth, type AuthenticatedRequest } from '../middleware/auth.ts';
import { type ProductRow } from './products.ts';

const router = Router();

interface OrderRow {
  id: number;
  order_number: string;
  user_id: number | null;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  delivery_address: string;
  delivery_instructions: string;
  subtotal: number;
  delivery_cost: number;
  total: number;
  status: string;
  created_at: string;
}

interface OrderItemRow {
  id: number;
  order_id: number;
  product_id: number | null;
  product_name: string;
  product_image: string;
  sku: string;
  size: string;
  color: string;
  unit_price: number;
  quantity: number;
}

function formatOrder(order: OrderRow, items: OrderItemRow[]) {
  return {
    id: order.id,
    orderNumber: order.order_number,
    userId: order.user_id,
    firstName: order.first_name,
    lastName: order.last_name,
    email: order.email,
    phone: order.phone,
    country: order.country,
    city: order.city,
    deliveryAddress: order.delivery_address,
    deliveryInstructions: order.delivery_instructions || '',
    subtotal: order.subtotal,
    deliveryCost: order.delivery_cost,
    total: order.total,
    status: order.status,
    createdAt: order.created_at,
    items: items.map((item) => ({
      id: item.id,
      productId: item.product_id,
      productName: item.product_name,
      productImage: item.product_image,
      sku: item.sku,
      size: item.size,
      color: item.color,
      unitPrice: item.unit_price,
      quantity: item.quantity,
    })),
  };
}

function attachOrderItems(orders: OrderRow[]) {
  if (orders.length === 0) return [];
  const items = db
    .prepare('SELECT * FROM order_items WHERE order_id IN (' + orders.map(() => '?').join(',') + ')')
    .all(...orders.map((o) => o.id)) as unknown as OrderItemRow[];
  const byOrder = new Map<number, OrderItemRow[]>();
  for (const item of items) {
    const list = byOrder.get(item.order_id) || [];
    list.push(item);
    byOrder.set(item.order_id, list);
  }
  return orders.map((order) => formatOrder(order, byOrder.get(order.id) || []));
}

const checkoutSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(60),
  lastName: z.string().trim().min(1, 'Last name is required').max(60),
  email: z.string().trim().email('Valid email address is required'),
  phone: z.string().trim().min(6, 'Phone number is required').max(40),
  country: z.string().trim().min(2, 'Country is required').max(80),
  city: z.string().trim().min(2, 'City is required').max(80),
  deliveryAddress: z.string().trim().min(5, 'Delivery address is required').max(250),
  deliveryInstructions: z.string().trim().max(500).optional().default(''),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        size: z.string().trim().min(1),
        color: z.string().trim().min(1),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1, 'Your cart is empty'),
});

router.post('/', optionalAuth, (req: AuthenticatedRequest, res) => {
  const parsed = checkoutSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid checkout information' });
    return;
  }

  const data = parsed.data;
  const orderNumber = `LUMI-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}`;

  try {
    db.exec('BEGIN IMMEDIATE;');

    let subtotal = 0;
    const preparedItems: Array<{
      product: ProductRow;
      image: string;
      size: string;
      color: string;
      quantity: number;
    }> = [];

    for (const reqItem of data.items) {
      const product = db
        .prepare('SELECT * FROM products WHERE id = ?')
        .get(reqItem.productId) as ProductRow | undefined;

      if (!product) {
        throw new Error(`Product #${reqItem.productId} no longer exists`);
      }
      const sizes = JSON.parse(product.sizes) as string[];
      const colors = JSON.parse(product.colors) as Array<{ name: string; hex: string }>;
      if (!sizes.includes(reqItem.size)) {
        throw new Error(`Size ${reqItem.size} is unavailable for ${product.name}`);
      }
      if (!colors.some((c) => c.name === reqItem.color)) {
        throw new Error(`Color ${reqItem.color} is unavailable for ${product.name}`);
      }
      if (product.stock_quantity < reqItem.quantity) {
        throw new Error(
          product.stock_quantity === 0
            ? `${product.name} is currently out of stock`
            : `Only ${product.stock_quantity} unit(s) of ${product.name} remaining in stock`
        );
      }

      const images = JSON.parse(product.images) as string[];
      subtotal += product.price * reqItem.quantity;
      preparedItems.push({
        product,
        image: images[0] || '',
        size: reqItem.size,
        color: reqItem.color,
        quantity: reqItem.quantity,
      });
    }

    const deliveryCost = subtotal >= CONFIG.FREE_SHIPPING_THRESHOLD ? 0 : CONFIG.STANDARD_SHIPPING_FEE;
    const total = Number((subtotal + deliveryCost).toFixed(2));

    const orderResult = db
      .prepare(
        `INSERT INTO orders (
          order_number, user_id, first_name, last_name, email, phone, country, city,
          delivery_address, delivery_instructions, subtotal, delivery_cost, total, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`
      )
      .run(
        orderNumber,
        req.user?.userId ?? null,
        data.firstName,
        data.lastName,
        data.email.toLowerCase(),
        data.phone,
        data.country,
        data.city,
        data.deliveryAddress,
        data.deliveryInstructions || '',
        Number(subtotal.toFixed(2)),
        deliveryCost,
        total
      );

    const orderId = Number(orderResult.lastInsertRowid);
    const insertItem = db.prepare(
      `INSERT INTO order_items (
        order_id, product_id, product_name, product_image, sku, size, color, unit_price, quantity
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const decrementStock = db.prepare(
      'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ? AND stock_quantity >= ?'
    );

    for (const item of preparedItems) {
      insertItem.run(
        orderId,
        item.product.id,
        item.product.name,
        item.image,
        item.product.sku,
        item.size,
        item.color,
        item.product.price,
        item.quantity
      );
      const stockUpdate = decrementStock.run(item.quantity, item.product.id, item.quantity);
      if (stockUpdate.changes === 0) {
        throw new Error(`Insufficient stock while reserving ${item.product.name}`);
      }
    }

    if (req.user) {
      db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user.userId);
    }

    db.exec('COMMIT;');

    const createdOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as unknown as OrderRow;
    const createdItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId) as unknown as OrderItemRow[];

    res.status(201).json({ order: formatOrder(createdOrder, createdItems) });
  } catch (err) {
    try {
      db.exec('ROLLBACK;');
    } catch {
      // Ignore rollback error if transaction not active
    }
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to complete order' });
  }
});

router.get('/my', requireAuth, (req: AuthenticatedRequest, res) => {
  const orders = db
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC')
    .all(req.user!.userId) as unknown as OrderRow[];
  res.json({ orders: attachOrderItems(orders) });
});

router.get('/track/:orderNumber', (req, res) => {
  const order = db
    .prepare('SELECT * FROM orders WHERE order_number = ?')
    .get(req.params.orderNumber) as OrderRow | undefined;
  if (!order) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id) as unknown as OrderItemRow[];
  res.json({ order: formatOrder(order, items) });
});

router.get('/admin/all', requireAuth, requireAdmin, (req, res) => {
  const { status } = req.query;
  let orders: OrderRow[];
  if (status && typeof status === 'string' && status !== 'All') {
    orders = db
      .prepare('SELECT * FROM orders WHERE status = ? ORDER BY created_at DESC')
      .all(status) as unknown as OrderRow[];
  } else {
    orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all() as unknown as OrderRow[];
  }
  res.json({ orders: attachOrderItems(orders) });
});

const statusSchema = z.object({
  status: z.enum(['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']),
});

router.put('/admin/:id/status', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid order status' });
    return;
  }

  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as OrderRow | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }

  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(parsed.data.status, id);
  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as unknown as OrderRow;
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(id) as unknown as OrderItemRow[];

  res.json({ order: formatOrder(updated, items) });
});

router.get('/admin/dashboard', requireAuth, requireAdmin, (_req, res) => {
  const revRow = db
    .prepare(`SELECT COALESCE(SUM(total), 0) as totalRevenue, COUNT(*) as totalOrders FROM orders WHERE status != 'Cancelled'`)
    .get() as { totalRevenue: number; totalOrders: number };
  const pendingRow = db
    .prepare(`SELECT COUNT(*) as count FROM orders WHERE status IN ('Pending', 'Processing')`)
    .get() as { count: number };
  const productRow = db
    .prepare(`SELECT COUNT(*) as totalProducts, SUM(CASE WHEN stock_quantity <= 10 THEN 1 ELSE 0 END) as lowStockCount FROM products`)
    .get() as { totalProducts: number; lowStockCount: number };
  const customerRow = db.prepare(`SELECT COUNT(*) as totalCustomers FROM users WHERE role = 'customer'`).get() as {
    totalCustomers: number;
  };

  const recentOrders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 8').all() as unknown as OrderRow[];
  const customers = db
    .prepare(
      `SELECT id, first_name as firstName, last_name as lastName, email, role, phone, country, city, created_at as createdAt
       FROM users ORDER BY created_at DESC`
    )
    .all();
  const subscribers = db
    .prepare('SELECT id, email, created_at as createdAt FROM newsletter_subscribers ORDER BY created_at DESC')
    .all();

  res.json({
    stats: {
      totalRevenue: revRow.totalRevenue,
      totalOrders: revRow.totalOrders,
      pendingOrders: pendingRow.count,
      totalProducts: productRow.totalProducts,
      lowStockCount: productRow.lowStockCount || 0,
      totalCustomers: customerRow.totalCustomers,
    },
    recentOrders: attachOrderItems(recentOrders),
    customers,
    subscribers,
  });
});

export default router;
