import express from 'express';
import path from 'path';
import helmet from 'helmet';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';

import authRoutes from './server/routes/authRoutes';
import postRoutes from './server/routes/postRoutes';
import chatRoutes from './server/routes/chatRoutes';
import blockRoutes from './server/routes/blockRoutes';
import reportRoutes from './server/routes/reportRoutes';
import adminRoutes from './server/routes/adminRoutes';
import { errorHandler } from './server/middleware/errorHandler';

const app = express();
const PORT = 3000;

// 1. Security Headers via Helmet
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "blob:", "https://storage.googleapis.com", "https:"],
        mediaSrc: ["'self'", "data:", "blob:", "https://storage.googleapis.com", "https:"],
        connectSrc: [
          "'self'",
          "https://firestore.googleapis.com",
          "https://identitytoolkit.googleapis.com",
          "https://storage.googleapis.com",
          "https://securetoken.googleapis.com",
          "wss:",
          "ws:",
          "https:",
        ],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
      },
    },
    strictTransportSecurity: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
  })
);

// 2. Force HTTPS in Production
app.use((req, res, next) => {
  if (process.env.NODE_ENV === 'production') {
    const proto = req.headers['x-forwarded-proto'];
    if (proto && proto !== 'https') {
      return res.redirect(301, `https://${req.headers.host}${req.url}`);
    }
  }
  next();
});

// 3. CORS Configuration
const getCorsOrigin = () => {
  if (process.env.ALLOWED_ORIGIN) {
    return process.env.ALLOWED_ORIGIN;
  }
  if (process.env.APP_URL) {
    return process.env.APP_URL;
  }
  if (process.env.NODE_ENV !== 'production') {
    return '*';
  }
  return false;
};

app.use(
  cors({
    origin: (origin, callback) => {
      const allowed = getCorsOrigin();
      if (!origin || allowed === '*') {
        return callback(null, true);
      }
      if (typeof allowed === 'string' && (origin === allowed || allowed.split(',').map((s) => s.trim()).includes(origin))) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// API Health Check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Mount Routes
app.use('/api', authRoutes);
app.use('/api', postRoutes);
app.use('/api', chatRoutes);
app.use('/api', blockRoutes);
app.use('/api', reportRoutes);
app.use('/api', adminRoutes);

// Global Error Handler Middleware
app.use(errorHandler);



// Vite Middleware & Static Asset Serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[FLURE Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
