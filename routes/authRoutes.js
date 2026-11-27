import express from 'express';
import { SalesforceClient } from '../salesforceClient.js';
import { config } from '../config.js';

const router = express.Router();

// GET /api/auth/login - Initiate OAuth 2.0 Web Server Flow
router.get('/login', (req, res) => {
  // Check if Client ID is configured
  if (!config.salesforce.clientId || config.salesforce.clientId === 'your_consumer_key_from_external_client_app') {
    return res.status(400).json({
      error: 'Salesforce Client ID not configured',
      message: 'Please set SALESFORCE_CLIENT_ID and SALESFORCE_CLIENT_SECRET in the .env file. Or click "Use Demo Mode" to preview without Salesforce credentials.'
    });
  }

  const authUrl = SalesforceClient.getAuthorizationUrl();
  res.redirect(authUrl);
});

// GET /api/auth/callback - Handle OAuth 2.0 Callback from Salesforce
router.get('/callback', async (req, res) => {
  const { code, error, error_description } = req.query;

  if (error) {
    console.error('OAuth authorization error:', error, error_description);
    return res.redirect(`${config.clientUrl}?auth_error=${encodeURIComponent(error_description || error)}`);
  }

  if (!code) {
    return res.redirect(`${config.clientUrl}?auth_error=Missing+authorization+code`);
  }

  try {
    const tokenData = await SalesforceClient.exchangeCodeForToken(code);

    // Save tokens in encrypted/session cookie
    req.session.salesforceAuth = tokenData;
    req.session.isDemoMode = false;

    console.log(`Successfully authenticated user ${tokenData.username} on ${tokenData.instanceUrl}`);
    res.redirect(`${config.clientUrl}?auth_success=true`);
  } catch (err) {
    console.error('Failed to exchange code:', err.message);
    res.redirect(`${config.clientUrl}?auth_error=${encodeURIComponent(err.message)}`);
  }
});

// GET /api/auth/status - Get current session status
router.get('/status', (req, res) => {
  const auth = req.session?.salesforceAuth;
  const isDemo = req.session?.isDemoMode ?? true; // Defaults to Demo Mode for instant usability

  if (auth && !isDemo) {
    res.json({
      isAuthenticated: true,
      isDemoMode: false,
      user: {
        username: auth.username,
        displayName: auth.displayName,
        email: auth.email,
        instanceUrl: auth.instanceUrl,
        orgId: auth.orgId
      },
      configured: Boolean(config.salesforce.clientId && config.salesforce.clientSecret)
    });
  } else {
    res.json({
      isAuthenticated: false,
      isDemoMode: isDemo,
      user: isDemo ? {
        username: 'demo.developer@cloudvandana.dev',
        displayName: 'Demo Developer Org',
        email: 'demo@cloudvandana.com',
        instanceUrl: 'https://demo-dev-ed.develop.my.salesforce.com',
        orgId: '00D5j00000DEMOORG'
      } : null,
      configured: Boolean(config.salesforce.clientId && config.salesforce.clientSecret)
    });
  }
});

// POST /api/auth/mode - Switch between Demo Mode and Live Salesforce Mode
router.post('/mode', (req, res) => {
  const { demoMode } = req.body;
  req.session.isDemoMode = Boolean(demoMode);
  res.json({ success: true, isDemoMode: req.session.isDemoMode });
});

// POST /api/auth/logout - Terminate session
router.post('/logout', (req, res) => {
  req.session = null;
  res.json({ success: true, message: 'Logged out successfully' });
});

export default router;
