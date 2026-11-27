import express from 'express';
import cors from 'cors';
import cookieSession from 'cookie-session';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { config } from './config.js';
import authRoutes from './routes/authRoutes.js';
import salesforceRoutes from './routes/salesforceRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors({
  origin: config.clientUrl,
  credentials: true
}));

// Cookie Session middleware
app.use(cookieSession({
  name: 'sf_session',
  keys: [config.sessionSecret],
  maxAge: 24 * 60 * 60 * 1000, // 24 hours
  sameSite: 'lax',
  secure: false // Set to true if running strictly on HTTPS
}));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/salesforce', salesforceRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    salesforceConfigured: Boolean(config.salesforce.clientId && config.salesforce.clientSecret),
    version: '1.0.0'
  });
});

// Serve frontend static build if available in production
const clientDistPath = path.resolve(__dirname, '../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message
  });
});

app.listen(config.port, () => {
  console.log(`=======================================================`);
  console.log(` Salesforce CRUD Web Server is running on port ${config.port}`);
  console.log(` Client URL: ${config.clientUrl}`);
  console.log(` Mode: ${config.salesforce.clientId ? 'Salesforce OAuth Ready' : 'Demo / Mock Mode Active'}`);
  console.log(`=======================================================`);
});
