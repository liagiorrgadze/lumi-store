import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { CONFIG } from './config.ts';

const dbDir = path.dirname(CONFIG.DATABASE_PATH);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const db = new DatabaseSync(CONFIG.DATABASE_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
      phone TEXT DEFAULT '',
      country TEXT DEFAULT '',
      city TEXT DEFAULT '',
      address TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      price REAL NOT NULL CHECK (price >= 0),
      original_price REAL CHECK (original_price IS NULL OR original_price >= 0),
      images TEXT NOT NULL, -- JSON array of image URLs
      category TEXT NOT NULL CHECK (category IN ('Women''s Clothing', 'Men''s Clothing', 'Shoes', 'Bags', 'Accessories')),
      sizes TEXT NOT NULL, -- JSON array of strings
      colors TEXT NOT NULL, -- JSON array of { name, hex }
      stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
      sku TEXT NOT NULL UNIQUE,
      is_new_arrival INTEGER NOT NULL DEFAULT 0,
      is_best_seller INTEGER NOT NULL DEFAULT 0,
      is_featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      size TEXT NOT NULL,
      color TEXT NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, product_id, size, color)
    );

    CREATE TABLE IF NOT EXISTS wishlist_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, product_id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      country TEXT NOT NULL,
      city TEXT NOT NULL,
      delivery_address TEXT NOT NULL,
      delivery_instructions TEXT DEFAULT '',
      subtotal REAL NOT NULL,
      delivery_cost REAL NOT NULL,
      total REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
      product_name TEXT NOT NULL,
      product_image TEXT NOT NULL,
      sku TEXT NOT NULL,
      size TEXT NOT NULL,
      color TEXT NOT NULL,
      unit_price REAL NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0)
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      author_name TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      title TEXT NOT NULL,
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seedInitialData();
}

function seedInitialData(): void {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userCount.count === 0) {
    const adminHash = bcrypt.hashSync('Admin123!', 10);
    const customerHash = bcrypt.hashSync('Customer123!', 10);
    const secondCustomerHash = bcrypt.hashSync('Atelier2026!', 10);

    const insertUser = db.prepare(`
      INSERT INTO users (first_name, last_name, email, password_hash, role, phone, country, city, address)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertUser.run(
      'Elena',
      'Vance',
      'admin@lumistore.com',
      adminHash,
      'admin',
      '+1 (212) 555-0140',
      'United States',
      'New York',
      '48 Mercer Street, Suite 4B'
    );
    insertUser.run(
      'Claire',
      'Laurent',
      'claire@lumistore.com',
      customerHash,
      'customer',
      '+33 1 42 68 55 12',
      'France',
      'Paris',
      '18 Rue de Turenne, Le Marais'
    );
    insertUser.run(
      'Marcus',
      'Lindqvist',
      'marcus@lumistore.com',
      secondCustomerHash,
      'customer',
      '+46 8 501 234 00',
      'Sweden',
      'Stockholm',
      'Biblioteksgatan 11'
    );
  }

  const productCount = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };
  if (productCount.count === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (
        name, description, price, original_price, images, category, sizes, colors,
        stock_quantity, sku, is_new_arrival, is_best_seller, is_featured, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const catalog = [
      {
        name: 'Belted Virgin Wool Trench Coat',
        description:
          'Tailored from double-faced Italian virgin wool in a fluid, elongated silhouette. Finished with horn buttons, storm welt pockets, and a detachable waist belt for effortless architectural drape.',
        price: 680,
        original_price: 820,
        images: [
          '/media/product_wool_trench_1794753408295.jpg',
          '/media/hero_editorial_runway_1794753407569.jpg',
        ],
        category: "Women's Clothing",
        sizes: ['XS', 'S', 'M', 'L'],
        colors: [
          { name: 'Camel Sand', hex: '#B99872' },
          { name: 'Obsidian', hex: '#18181B' },
        ],
        stock_quantity: 14,
        sku: 'LUMI-WC-101',
        is_new_arrival: 1,
        is_best_seller: 1,
        is_featured: 1,
        created_at: '2026-11-10T10:00:00Z',
      },
      {
        name: 'Bias-Cut Mulberry Silk Midi Dress',
        description:
          'Crafted from lustrous 22-momme mulberry silk cut on the bias to skim the silhouette effortlessly. Features a softly draped cowl neckline and delicate adjustable rouleau straps.',
        price: 420,
        original_price: null,
        images: [
          '/media/product_silk_midi_dress_1794753410658.jpg',
          '/media/editorial_womens_collection_1794753410673.jpg',
        ],
        category: "Women's Clothing",
        sizes: ['XS', 'S', 'M', 'L'],
        colors: [
          { name: 'Champagne Ivory', hex: '#EDE6D8' },
          { name: 'Warm Chalk', hex: '#F5F2EB' },
        ],
        stock_quantity: 18,
        sku: 'LUMI-WC-102',
        is_new_arrival: 1,
        is_best_seller: 0,
        is_featured: 1,
        created_at: '2026-11-09T14:30:00Z',
      },
      {
        name: 'Structured Wool-Cashmere Blazer',
        description:
          'Precision single-breasted tailoring engineered in brushed wool-cashmere twill. Designed with sharp peak lapels, canvassed shoulders, and a silk-cupro lining for clean structure.',
        price: 540,
        original_price: 640,
        images: [
          '/media/product_cashmere_blazer_1794753411780.jpg',
          '/media/editorial_womens_collection_1794753410673.jpg',
        ],
        category: "Women's Clothing",
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        colors: [
          { name: 'Obsidian', hex: '#141413' },
          { name: 'Warm Sand', hex: '#C7B8A5' },
        ],
        stock_quantity: 9,
        sku: 'LUMI-WC-103',
        is_new_arrival: 0,
        is_best_seller: 1,
        is_featured: 1,
        created_at: '2026-11-01T09:15:00Z',
      },
      {
        name: 'Draped Atelier Silk Suiting Set',
        description:
          'Softly wrapped ivory silk blouse layered beneath an unlined camel wool blazer. Balances relaxed studio ease with disciplined Savile Row proportioning.',
        price: 495,
        original_price: null,
        images: [
          '/media/editorial_womens_collection_1794753410673.jpg',
          '/media/product_silk_midi_dress_1794753410658.jpg',
        ],
        category: "Women's Clothing",
        sizes: ['XS', 'S', 'M', 'L'],
        colors: [
          { name: 'Oatmeal', hex: '#D4C5B2' },
          { name: 'Ivory', hex: '#F3EFE6' },
        ],
        stock_quantity: 11,
        sku: 'LUMI-WC-104',
        is_new_arrival: 1,
        is_best_seller: 0,
        is_featured: 0,
        created_at: '2026-11-08T11:20:00Z',
      },
      {
        name: 'Charcoal Cashmere Tailored Overcoat',
        description:
          'Woven in Biella from 90% virgin wool and 10% cashmere for exceptional warmth without bulk. Clean notch lapel, concealed horn button placket, and tailored sleeve pitch.',
        price: 760,
        original_price: 890,
        images: [
          '/media/product_mens_overcoat_1794753410677.jpg',
          '/media/editorial_mens_collection_1794753408863.jpg',
        ],
        category: "Men's Clothing",
        sizes: ['S', 'M', 'L', 'XL'],
        colors: [
          { name: 'Slate Charcoal', hex: '#36393C' },
          { name: 'Obsidian', hex: '#141413' },
        ],
        stock_quantity: 12,
        sku: 'LUMI-MC-201',
        is_new_arrival: 1,
        is_best_seller: 1,
        is_featured: 1,
        created_at: '2026-11-11T08:00:00Z',
      },
      {
        name: 'Belgian Linen Studio Overshirt',
        description:
          'Heavyweight washed Belgian flax linen cut with a boxy architectural block, twin chest patch pockets, and genuine dark horn buttons for year-round layering.',
        price: 245,
        original_price: null,
        images: [
          '/media/product_mens_linen_shirt_1794753411240.jpg',
          '/media/editorial_mens_collection_1794753408863.jpg',
        ],
        category: "Men's Clothing",
        sizes: ['S', 'M', 'L', 'XL'],
        colors: [
          { name: 'Raw Flax', hex: '#CBBFA9' },
          { name: 'Chalk', hex: '#EAE6DF' },
        ],
        stock_quantity: 22,
        sku: 'LUMI-MC-202',
        is_new_arrival: 1,
        is_best_seller: 0,
        is_featured: 0,
        created_at: '2026-11-06T12:00:00Z',
      },
      {
        name: 'Double-Pleat Virgin Wool Trousers',
        description:
          'High-rise tailored trousers cut with deep front pleats and a subtle taper to the ankle. Constructed from breathable four-season merino wool Barathea.',
        price: 310,
        original_price: 360,
        images: [
          '/media/product_mens_trousers_1794753411843.jpg',
          '/media/product_mens_overcoat_1794753410677.jpg',
        ],
        category: "Men's Clothing",
        sizes: ['S', 'M', 'L', 'XL'],
        colors: [
          { name: 'Obsidian', hex: '#141413' },
          { name: 'Anthracite', hex: '#404245' },
        ],
        stock_quantity: 16,
        sku: 'LUMI-MC-203',
        is_new_arrival: 0,
        is_best_seller: 1,
        is_featured: 1,
        created_at: '2026-10-28T16:40:00Z',
      },
      {
        name: 'Architectural Merino Overcoat Look',
        description:
          'Minimalist three-button long overcoat paired with fine-gauge ribbed merino knitwear. Hand-finished seams and softly structured shoulder line.',
        price: 720,
        original_price: null,
        images: [
          '/media/editorial_mens_collection_1794753408863.jpg',
          '/media/product_mens_overcoat_1794753410677.jpg',
        ],
        category: "Men's Clothing",
        sizes: ['M', 'L', 'XL'],
        colors: [
          { name: 'Charcoal', hex: '#2D3033' },
          { name: 'Espresso', hex: '#3D2B22' },
        ],
        stock_quantity: 7,
        sku: 'LUMI-MC-204',
        is_new_arrival: 0,
        is_best_seller: 0,
        is_featured: 1,
        created_at: '2026-10-24T10:15:00Z',
      },
      {
        name: 'Hand-Burnished Calfskin Chelsea Boots',
        description:
          'Goodyear-welted ankle boots crafted in Tuscany from full-grain vegetable-tanned calfskin. Detailed with tonal elastic gussets and stacked leather heels.',
        price: 485,
        original_price: 560,
        images: [
          '/media/product_leather_chelsea_boots_1794753413005.jpg',
          '/media/product_mens_trousers_1794753411843.jpg',
        ],
        category: 'Shoes',
        sizes: ['38', '39', '40', '41', '42', '43', '44'],
        colors: [
          { name: 'Espresso', hex: '#452C20' },
          { name: 'Obsidian', hex: '#141413' },
        ],
        stock_quantity: 15,
        sku: 'LUMI-SH-301',
        is_new_arrival: 1,
        is_best_seller: 1,
        is_featured: 1,
        created_at: '2026-11-07T09:00:00Z',
      },
      {
        name: 'Architectural Pebble Leather Tote',
        description:
          'Structured trapezoid top-handle bag sculpted from supple French pebble-grained calf leather. Secured with a custom brushed brass turn-lock clasp and suede-lined interior.',
        price: 590,
        original_price: null,
        images: [
          '/media/product_leather_tote_bag_1794753412210.jpg',
          '/media/editorial_womens_collection_1794753410673.jpg',
        ],
        category: 'Bags',
        sizes: ['One Size'],
        colors: [
          { name: 'Warm Taupe', hex: '#8E7D6E' },
          { name: 'Obsidian', hex: '#141413' },
        ],
        stock_quantity: 10,
        sku: 'LUMI-BG-401',
        is_new_arrival: 1,
        is_best_seller: 1,
        is_featured: 1,
        created_at: '2026-11-12T11:00:00Z',
      },
      {
        name: 'Brushed Cashmere Wrap Scarf',
        description:
          'Loomed in Scotland from Grade-A Inner Mongolian cashmere and teasel-brushed for a cloud-like halo. Generous dimensions allow effortless draping over tailored coats.',
        price: 195,
        original_price: 240,
        images: [
          '/media/product_cashmere_scarf_sunglasses_1794753411822.jpg',
          '/media/product_wool_trench_1794753408295.jpg',
        ],
        category: 'Accessories',
        sizes: ['One Size'],
        colors: [
          { name: 'Oatmeal', hex: '#D8CFC2' },
          { name: 'Stone', hex: '#9A958E' },
        ],
        stock_quantity: 28,
        sku: 'LUMI-AC-501',
        is_new_arrival: 1,
        is_best_seller: 1,
        is_featured: 0,
        created_at: '2026-11-04T15:00:00Z',
      },
      {
        name: 'Sculpted Tortoise Acetate Sunglasses',
        description:
          'Hand-beveled Japanese Mazzucchelli cellulose acetate frames fitted with CR-39 UV400 mineral-tinted olive lenses and custom five-barrel titanium hinges.',
        price: 265,
        original_price: null,
        images: [
          '/media/product_cashmere_scarf_sunglasses_1794753411822.jpg',
          '/media/hero_editorial_runway_1794753407569.jpg',
        ],
        category: 'Accessories',
        sizes: ['One Size'],
        colors: [
          { name: 'Dark Tortoise', hex: '#4A3122' },
          { name: 'Obsidian', hex: '#141413' },
        ],
        stock_quantity: 19,
        sku: 'LUMI-AC-502',
        is_new_arrival: 0,
        is_best_seller: 0,
        is_featured: 1,
        created_at: '2026-10-19T13:30:00Z',
      },
    ];

    for (const item of catalog) {
      insertProduct.run(
        item.name,
        item.description,
        item.price,
        item.original_price,
        JSON.stringify(item.images),
        item.category,
        JSON.stringify(item.sizes),
        JSON.stringify(item.colors),
        item.stock_quantity,
        item.sku,
        item.is_new_arrival,
        item.is_best_seller,
        item.is_featured,
        item.created_at
      );
    }
  }

  const reviewCount = db.prepare('SELECT COUNT(*) as count FROM reviews').get() as { count: number };
  if (reviewCount.count === 0) {
    const insertReview = db.prepare(`
      INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insertReview.run(
      1,
      2,
      'Claire Laurent',
      5,
      'Impeccable drape and wool weight',
      'The double-faced wool feels substantial yet effortless on the shoulders. True to size with room for fine knitwear beneath.',
      '2026-11-11T16:00:00Z'
    );
    insertReview.run(
      1,
      null,
      'Sora Takahashi',
      5,
      'Architectural wardrobe anchor',
      'Cleanest lapels and belt detailing I have owned. Worth every cent.',
      '2026-11-12T09:30:00Z'
    );
    insertReview.run(
      5,
      3,
      'Marcus Lindqvist',
      5,
      'Exceptional tailoring',
      'Wears smoothly over a blazer or turtleneck. The slate charcoal tone pairs with everything in my capsule wardrobe.',
      '2026-11-12T12:15:00Z'
    );
    insertReview.run(
      9,
      3,
      'Marcus Lindqvist',
      4,
      'Rich leather patina',
      'Break-in took only two wears and the Goodyear welt construction feels rock solid for autumn weather.',
      '2026-11-10T18:00:00Z'
    );
    insertReview.run(
      10,
      2,
      'Claire Laurent',
      5,
      'Architectural and spacious',
      'Holds a 13-inch laptop and daily essentials without losing its crisp silhouette.',
      '2026-11-13T10:45:00Z'
    );
  }

  const orderCount = db.prepare('SELECT COUNT(*) as count FROM orders').get() as { count: number };
  if (orderCount.count === 0) {
    const insertOrder = db.prepare(`
      INSERT INTO orders (
        order_number, user_id, first_name, last_name, email, phone, country, city,
        delivery_address, delivery_instructions, subtotal, delivery_cost, total, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertOrderItem = db.prepare(`
      INSERT INTO order_items (
        order_id, product_id, product_name, product_image, sku, size, color, unit_price, quantity
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const r1 = insertOrder.run(
      'LUMI-2026-1041',
      2,
      'Claire',
      'Laurent',
      'claire@lumistore.com',
      '+33 1 42 68 55 12',
      'France',
      'Paris',
      '18 Rue de Turenne, Le Marais',
      'Leave with concierge if unavailable',
      1270,
      0,
      1270,
      'Delivered',
      '2026-11-05T14:22:00Z'
    );
    insertOrderItem.run(
      Number(r1.lastInsertRowid),
      1,
      'Belted Virgin Wool Trench Coat',
      '/media/product_wool_trench_1794753408295.jpg',
      'LUMI-WC-101',
      'S',
      'Camel Sand',
      680,
      1
    );
    insertOrderItem.run(
      Number(r1.lastInsertRowid),
      10,
      'Architectural Pebble Leather Tote',
      '/media/product_leather_tote_bag_1794753412210.jpg',
      'LUMI-BG-401',
      'One Size',
      'Warm Taupe',
      590,
      1
    );

    const r2 = insertOrder.run(
      'LUMI-2026-1042',
      3,
      'Marcus',
      'Lindqvist',
      'marcus@lumistore.com',
      '+46 8 501 234 00',
      'Sweden',
      'Stockholm',
      'Biblioteksgatan 11',
      'Ring courtyard intercom 04',
      1245,
      0,
      1245,
      'Shipped',
      '2026-11-11T09:10:00Z'
    );
    insertOrderItem.run(
      Number(r2.lastInsertRowid),
      5,
      'Charcoal Cashmere Tailored Overcoat',
      '/media/product_mens_overcoat_1794753410677.jpg',
      'LUMI-MC-201',
      'L',
      'Slate Charcoal',
      760,
      1
    );
    insertOrderItem.run(
      Number(r2.lastInsertRowid),
      9,
      'Hand-Burnished Calfskin Chelsea Boots',
      '/media/product_leather_chelsea_boots_1794753413005.jpg',
      'LUMI-SH-301',
      '42',
      'Espresso',
      485,
      1
    );

    const r3 = insertOrder.run(
      'LUMI-2026-1043',
      2,
      'Claire',
      'Laurent',
      'claire@lumistore.com',
      '+33 1 42 68 55 12',
      'France',
      'Paris',
      '18 Rue de Turenne, Le Marais',
      '',
      195,
      18,
      213,
      'Processing',
      '2026-11-14T11:45:00Z'
    );
    insertOrderItem.run(
      Number(r3.lastInsertRowid),
      11,
      'Brushed Cashmere Wrap Scarf',
      '/media/product_cashmere_scarf_sunglasses_1794753411822.jpg',
      'LUMI-AC-501',
      'One Size',
      'Oatmeal',
      195,
      1
    );
  }

  const subCount = db.prepare('SELECT COUNT(*) as count FROM newsletter_subscribers').get() as { count: number };
  if (subCount.count === 0) {
    db.prepare('INSERT INTO newsletter_subscribers (email) VALUES (?)').run('claire@lumistore.com');
    db.prepare('INSERT INTO newsletter_subscribers (email) VALUES (?)').run('editorial@vogue-archive.example');
  }
}
