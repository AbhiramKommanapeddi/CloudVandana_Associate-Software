import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from root or server
dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const config = {
  port: process.env.PORT || 5000,
  sessionSecret: process.env.SESSION_SECRET || 'salesforce-crud-secret-key-12345',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  salesforce: {
    loginUrl: process.env.SALESFORCE_LOGIN_URL || 'https://login.salesforce.com',
    clientId: process.env.SALESFORCE_CLIENT_ID || '',
    clientSecret: process.env.SALESFORCE_CLIENT_SECRET || '',
    callbackUrl: process.env.SALESFORCE_CALLBACK_URL || 'http://localhost:5000/api/auth/callback',
    apiVersion: 'v60.0'
  }
};
