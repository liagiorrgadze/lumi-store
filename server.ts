import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { CONFIG } from './server/config.ts';
import { initDatabase } from './server/db.ts';
import authRoutes from './server/routes/auth.ts';
import productRoutes from './server/routes/products.ts';
import cartRoutes from './server/routes/cart.ts';
import wishlistRoutes from './server/routes/wishlist.ts';
import orderRoutes from './server/routes/orders.ts';
import newsletterRoutes from './server/routes/newsletter.ts';

initDatabase();

const app = express();

app.use(
  cors({
    origin: CONFIG.CORS_ORIGIN === '*' ? true : CONFIG.CORS_ORIGIN.split(','),
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

// Serve generated fashion photography cleanly in both dev and production
const mediaDir = path.resolve(process.cwd(), 'src', 'assets', 'images');
app.use('/media', express.static(mediaDir));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', store: 'LUMI STORE' });
});

// REST API routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/newsletter', newsletterRoutes);

// Error handler for API routes
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

async function startServer() {
  if (!CONFIG.IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(CONFIG.PORT, '0.0.0.0', () => {
    console.log(`LUMI STORE server running on http://0.0.0.0:${CONFIG.PORT}`);
  });
}

startServer();
