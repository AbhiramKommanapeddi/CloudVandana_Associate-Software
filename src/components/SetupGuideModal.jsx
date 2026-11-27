import React, { useState } from 'react';
import { 
  X, 
  ExternalLink, 
  CheckCircle2, 
  Copy, 
  Key, 
  ShieldCheck, 
  BookOpen, 
  Layers, 
  ArrowRight,
  Info
} from 'lucide-react';

export default function SetupGuideModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('org'); // 'org' | 'clientapp' | 'oauth' | 'env'
  const [copiedText, setCopiedText] = useState(null);

  if (!isOpen) return null;

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const callbackUrl = 'http://localhost:5000/api/auth/callback';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Salesforce Dev Org & External Client App Setup
              </h3>
              <p className="text-xs text-slate-500">
                Step-by-step developer guide for Assignment #1 requirements
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50/50 px-6 shrink-0 gap-6 text-xs font-semibold">
          {[
            { id: 'org', label: '1. Create Dev Org' },
            { id: 'clientapp', label: '2. External Client App' },
            { id: 'oauth', label: '3. OAuth 2.0 Flow' },
            { id: 'env', label: '4. Environment Variables' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-3 border-b-2 transition-all ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-700 leading-relaxed">
          
          {/* TAB 1: CREATE DEV ORG */}
          {activeTab === 'org' && (
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-blue-900">Requirement: Free Salesforce Developer Org</h4>
                  <p className="text-blue-800 mt-1">
                    Salesforce provides free Developer Edition orgs that never expire, complete with standard objects (Account, Opportunity, Lead, Contact, Case), sample data, and API access.
                  </p>
                </div>
              </div>

              <h4 className="font-bold text-slate-900 text-sm">Step 1: Sign Up</h4>
              <ol className="list-decimal pl-5 space-y-2 text-slate-600">
                <li>
                  Open the official signup page:{' '}
                  <a 
                    href="https://developer.salesforce.com/signup" 
                    target="_blank" 
                    rel="noreferrer"
                    className="text-blue-600 font-semibold underline inline-flex items-center gap-0.5"
                  >
                    developer.salesforce.com/signup <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
                <li>Fill in your details (First Name, Last Name, Email, Job Role, Company).</li>
                <li>
                  Enter a unique <strong>Username</strong> formatted as an email (e.g. <code className="bg-slate-100 px-1 py-0.5 rounded text-blue-600">yourname@dev-crud.org</code>).
                </li>
                <li>Click <strong>Sign me up</strong>.</li>
                <li>Check your email inbox, click the activation link, and set your password and security question.</li>
              </ol>
            </div>
          )}

          {/* TAB 2: EXTERNAL CLIENT APP */}
          {activeTab === 'clientapp' && (
            <div className="space-y-4">
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-emerald-900">External Client Apps in Salesforce</h4>
                  <p className="text-emerald-800 mt-1">
                    External Client Apps are Salesforce's modern, secure replacement for legacy Connected Apps. They provide granular OAuth 2.0 authorization, metadata API packaging, and REST API access.
                  </p>
                </div>
              </div>

              <h4 className="font-bold text-slate-900 text-sm">Step 2: Create External Client App in Setup</h4>
              <ol className="list-decimal pl-5 space-y-2 text-slate-600">
                <li>Log in to your Salesforce Developer Org (<code className="bg-slate-100 px-1 py-0.5 rounded">login.salesforce.com</code>).</li>
                <li>Click the Gear Icon (⚙️) in the upper right corner and select <strong>Setup</strong>.</li>
                <li>
                  In the Quick Find box on the left, type <strong>External Client App Manager</strong> (or <strong>App Manager</strong>).
                </li>
                <li>Click <strong>New External Client App</strong> (or <em>New Connected App</em>).</li>
                <li>
                  Enter basic app details:
                  <ul className="list-disc pl-5 mt-1 space-y-1">
                    <li><strong>App Name:</strong> <code className="bg-slate-100 px-1 py-0.5 rounded font-bold">Salesforce CRUD Portal</code></li>
                    <li><strong>Contact Email:</strong> Your email address</li>
                  </ul>
                </li>
                <li>
                  Under <strong>API (Enable OAuth Settings)</strong>:
                  <ul className="list-disc pl-5 mt-1 space-y-1">
                    <li>Check <strong>Enable OAuth Settings</strong>.</li>
                    <li>
                      <strong>Callback URL:</strong>
                      <div className="mt-1 flex items-center gap-2">
                        <code className="bg-slate-100 px-2 py-1 rounded text-blue-600 font-mono font-semibold">
                          {callbackUrl}
                        </code>
                        <button
                          onClick={() => copyToClipboard(callbackUrl, 'url')}
                          className="px-2 py-1 bg-slate-200 hover:bg-slate-300 rounded text-[11px] font-semibold"
                        >
                          {copiedText === 'url' ? 'Copied!' : 'Copy URL'}
                        </button>
                      </div>
                    </li>
                    <li>
                      <strong>Selected OAuth Scopes</strong> (Add the following):
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-mono text-[11px]">Manage user data via APIs (api)</span>
                        <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-mono text-[11px]">Perform requests at any time (refresh_token, offline_access)</span>
                        <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-mono text-[11px]">Access the identity URL service (id)</span>
                        <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-mono text-[11px]">Provide access to custom applications (web)</span>
                      </div>
                    </li>
                    <li>Ensure <strong>Require Secret for Web Server Flow</strong> is enabled.</li>
                  </ul>
                </li>
                <li>Click <strong>Save</strong> and wait 2-10 minutes for Salesforce global DNS/OAuth replication.</li>
                <li>
                  Go to the created App's <strong>OAuth Policies</strong> or <strong>Manage Consumer Details</strong> to reveal your <strong>Consumer Key (Client ID)</strong> and <strong>Consumer Secret</strong>.
                </li>
              </ol>
            </div>
          )}

          {/* TAB 3: OAUTH 2.0 FLOW */}
          {activeTab === 'oauth' && (
            <div className="space-y-4">
              <h4 className="font-bold text-slate-900 text-sm">OAuth 2.0 Web Server Flow (Authorization Code Grant)</h4>
              <p className="text-slate-600">
                This application uses the industry standard OAuth 2.0 Web Server Flow to securely authenticate users without exposing credentials to the client.
              </p>

              <div className="bg-slate-900 text-slate-200 rounded-xl p-4 font-mono text-[11px] space-y-2 leading-relaxed">
                <div className="text-emerald-400 font-bold">1. User Clicks "Log In with Salesforce":</div>
                <div>Frontend redirects browser to Salesforce Authorization Server:</div>
                <div className="text-blue-300 break-all">
                  https://login.salesforce.com/services/oauth2/authorize?response_type=code&client_id={'{CLIENT_ID}'}&redirect_uri=http://localhost:5000/api/auth/callback&scope=api+refresh_token+id+web
                </div>

                <div className="text-emerald-400 font-bold pt-2">2. User Consents & Authorizes:</div>
                <div>Salesforce prompts user to log in and approve permissions, then redirects to callback URL:</div>
                <div className="text-amber-300">
                  http://localhost:5000/api/auth/callback?code=aPr103xY9...
                </div>

                <div className="text-emerald-400 font-bold pt-2">3. Backend Exchanges Code for Tokens:</div>
                <div>Server executes HTTPS POST request to Salesforce Token Endpoint:</div>
                <div className="text-purple-300">
                  POST https://login.salesforce.com/services/oauth2/token
                  <br />
                  grant_type=authorization_code & code=... & client_id=... & client_secret=...
                </div>

                <div className="text-emerald-400 font-bold pt-2">4. Salesforce Issues Tokens:</div>
                <div>Returns <code className="text-emerald-300">access_token</code>, <code className="text-emerald-300">refresh_token</code>, <code className="text-emerald-300">instance_url</code>.</div>

                <div className="text-emerald-400 font-bold pt-2">5. Authenticated CRUD Requests:</div>
                <div>Server attaches <code className="text-emerald-300">Authorization: Bearer {'{access_token}'}</code> for all SOQL query and REST CRUD calls. Auto-refreshes token on expiration!</div>
              </div>
            </div>
          )}

          {/* TAB 4: ENVIRONMENT VARIABLES */}
          {activeTab === 'env' && (
            <div className="space-y-4">
              <h4 className="font-bold text-slate-900 text-sm">Configure your .env file</h4>
              <p className="text-slate-600">
                Place your Consumer Key and Consumer Secret in the root <code className="bg-slate-100 px-1 py-0.5 rounded text-blue-600">.env</code> file:
              </p>

              <div className="relative">
                <pre className="bg-slate-900 text-slate-100 p-4 rounded-xl font-mono text-[11px] overflow-x-auto">
{`PORT=5000
SESSION_SECRET=super_secret_session_key_salesforce_crud_webapp_2025

# Salesforce External Client App (OAuth 2.0)
SALESFORCE_LOGIN_URL=https://login.salesforce.com
SALESFORCE_CLIENT_ID=3MVG9...your_consumer_key_here...
SALESFORCE_CLIENT_SECRET=9183...your_consumer_secret_here...
SALESFORCE_CALLBACK_URL=http://localhost:5000/api/auth/callback

CLIENT_URL=http://localhost:5173`}
                </pre>
                <button
                  onClick={() => copyToClipboard(`PORT=5000\nSALESFORCE_LOGIN_URL=https://login.salesforce.com\nSALESFORCE_CLIENT_ID=\nSALESFORCE_CLIENT_SECRET=\nSALESFORCE_CALLBACK_URL=http://localhost:5000/api/auth/callback\nCLIENT_URL=http://localhost:5173`, 'env')}
                  className="absolute top-3 right-3 px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[10px] font-semibold flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedText === 'env' ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>

              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs">
                <strong>Tip:</strong> While you're waiting for Salesforce to create or activate your External Client App, you can test all features (infinite scroll pagination, CRUD operations, 5 standard objects) in <strong>Demo Mode</strong> right away!
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-slate-500 font-medium">
            Assignment #1: Associate Software Engineer - Salesforce CRUD
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all"
          >
            Got It
          </button>
        </div>

      </div>
    </div>
  );
}
