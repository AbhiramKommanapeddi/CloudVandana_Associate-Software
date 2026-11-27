# Salesforce Standard Objects CRUD Web Application

> **Assignment #1: Associate Software Engineer**  
> A full-stack web application executing standard CRUD (Create, Read, Update, Delete) operations on Salesforce standard objects (**Account**, **Opportunity**, **Lead**, **Contact**, and **Case**) with **OAuth 2.0 External Client App** authentication, dynamic schema rendering (5–10 fields per object), and **infinite scroll pagination (20 records per batch)**.

---

## 🌟 Key Features

1. **Central UI Dropdown**: Seamlessly switch between the 5 standard objects:
   - 🏢 **Account** (7 fields: Name, Type, Industry, Phone, Website, Annual Revenue, Billing City)
   - 📈 **Opportunity** (7 fields: Name, Stage, Amount, Close Date, Type, Lead Source, Probability)
   - 🎯 **Lead** (7 fields: First Name, Last Name, Company, Email, Phone, Status, Job Title)
   - 👥 **Contact** (7 fields: First Name, Last Name, Email, Phone, Title, Department, Lead Source)
   - 💼 **Case** (7 fields: Case Number, Subject, Status, Priority, Origin, Type, Description)
2. **Complete CRUD Operations**:
   - **Create**: Add new records with form validation, picklist select menus, currency/date inputs, and required field checks.
   - **Read / View**: Interactive read-only modal displaying all record details and audit timestamps.
   - **Update / Edit**: Pre-populated modal form to update fields and persist changes via Salesforce REST API `PATCH`.
   - **Delete**: Confirmation dialog executing Salesforce REST API `DELETE` with optimistic UI updates.
3. **Infinite Scroll Pagination (20 Records / Scroll)**:
   - Loads exactly 20 records at a time using SOQL `LIMIT 20 OFFSET X`.
   - Automatically detects scroll end via `IntersectionObserver` and seamlessly fetches the next 20 records.
   - Live record counter (e.g. *Showing 40 of 120 total records*).
4. **OAuth 2.0 Authentication via External Client App**:
   - Industry-standard **Authorization Code Grant** (Web Server Flow).
   - Server-side token exchange and secure session management.
   - Automatic access token refresh using `refresh_token`.
5. **Interactive Demo / Offline Mode**:
   - Out-of-the-box evaluation mode with 35+ realistic records per object.
   - Test infinite scroll and all CRUD operations immediately without waiting for Salesforce org setup.
   - Seamless one-click switch between Demo Mode and Live Salesforce Mode.

---

## 🛠️ Architecture & Tech Stack

```
┌─────────────────────────────────────────────────────────────┐
│                       React Frontend                        │
│   (Vite + Tailwind CSS + Lucide Icons + Infinite Scroll)    │
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTP / JSON (Proxy)
┌──────────────────────────────▼──────────────────────────────┐
│                    Express.js Backend                       │
│    (OAuth 2.0 Controller + Session + Salesforce Client)     │
└───────────────┬─────────────────────────────┬───────────────┘
                │ Authorization Code Flow     │ Bearer Token REST Calls
┌───────────────▼─────────────┐ ┌─────────────▼───────────────┐
│  Salesforce OAuth 2.0 Token │ │  Salesforce REST API v60.0  │
│  Endpoint (/services/oauth2)│ │  (SOQL Queries, sobjects/ ) │
└─────────────────────────────┘ └─────────────────────────────┘
```

- **Frontend**: React 18, Vite 6, Tailwind CSS, Lucide React icons.
- **Backend**: Node.js (v18+ / v20+ / v24+), Express.js, Axios, Cookie-Session, Dotenv.
- **APIs**: Salesforce REST API v60.0 (SOQL Query, SObject CRUD, Describe).

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js** (v18.x or later installed)
- **npm** (v9.x or later)

### 2. Clone & Install Dependencies

From the project root:
```bash
# Install root, backend, and frontend dependencies
npm run install-all
```
*(Or manually run `npm install` inside the root, `server/`, and `client/` folders).*

### 3. Run the Application

```bash
# Run both backend server (port 5000) and frontend client (port 5173) concurrently:
npm run dev
```

Open your browser at:
👉 **`http://localhost:5173`**

The application starts in **Interactive Demo Mode** by default so you can test all features right away!

---

## ☁️ Connecting to Salesforce (Dev Org & External Client App)

Follow these step-by-step instructions to connect your live Salesforce Developer Org.

### Step 1: Sign up for a Free Developer Org
1. Visit: [https://developer.salesforce.com/signup](https://developer.salesforce.com/signup)
2. Enter your details and an email-formatted username (e.g. `yourname@dev-crud.org`).
3. Click **Sign me up** and activate your account via the verification email.

### Step 2: Create an External Client App (or Connected App)
1. In your Salesforce Dev Org, click the **Gear Icon (⚙️)** in the top right $\rightarrow$ **Setup**.
2. In the Quick Find search box on the left, search for **External Client App Manager** (or **App Manager** $\rightarrow$ **New Connected App**).
3. Click **New External Client App**.
4. Set the basic details:
   - **App Name**: `Salesforce CRUD Portal`
   - **Contact Email**: your email address
5. Under **API (Enable OAuth Settings)**:
   - Check **Enable OAuth Settings**.
   - **Callback URL**: 
     ```
     http://localhost:5000/api/auth/callback
     ```
   - **Selected OAuth Scopes** (Add these scopes):
     - `Manage user data via APIs (api)`
     - `Perform requests at any time (refresh_token, offline_access)`
     - `Access the identity URL service (id)`
     - `Provide access to custom applications (web)`
   - Ensure **Require Secret for Web Server Flow** is enabled.
6. Click **Save**.
7. View your app's **OAuth Policies** or click **Manage Consumer Details** to copy your:
   - **Consumer Key** (`Client ID`)
   - **Consumer Secret** (`Client Secret`)

> ⏳ *Note:* Salesforce takes about 2–10 minutes to propagate new OAuth client configurations.

### Step 3: Configure `.env`
Update the `.env` file in the root directory:

```env
PORT=5000
SESSION_SECRET=super_secret_session_key_salesforce_crud_webapp_2025

# Salesforce External Client App (OAuth 2.0)
SALESFORCE_LOGIN_URL=https://login.salesforce.com
SALESFORCE_CLIENT_ID=your_consumer_key_here
SALESFORCE_CLIENT_SECRET=your_consumer_secret_here
SALESFORCE_CALLBACK_URL=http://localhost:5000/api/auth/callback

CLIENT_URL=http://localhost:5173
```

### Step 4: Log in to Salesforce
1. Restart your backend server (`npm run dev`).
2. Click **"Log In with Salesforce"** in the top navigation bar.
3. Log in with your Developer Org credentials and click **Allow**.
4. You will be redirected back to the portal with full read, write, update, and delete access to your Salesforce records!

---

## 🔒 OAuth 2.0 Web Server Flow Explained

```mermaid
sequenceDiagram
    autonumber
    actor User as User Browser
    participant Client as React App (5173)
    participant Server as Express Server (5000)
    participant SF_Auth as Salesforce OAuth Server
    participant SF_API as Salesforce REST API v60.0

    User->>Client: Clicks "Log In with Salesforce"
    Client->>Server: GET /api/auth/login
    Server-->>User: Redirects to Salesforce /services/oauth2/authorize
    User->>SF_Auth: Enters Credentials & Approves Scopes
    SF_Auth-->>Server: Redirects to /api/auth/callback?code=AUTH_CODE
    Server->>SF_Auth: POST /services/oauth2/token (grant_type=authorization_code, code, secret)
    SF_Auth-->>Server: Returns { access_token, refresh_token, instance_url }
    Server-->>User: Establishes secure HTTP-only session cookie & redirects to Client
    User->>Client: Interacts with Objects (Account, Opportunity, Lead, Contact, Case)
    Client->>Server: CRUD Request (e.g. GET /api/salesforce/Account/records?limit=20)
    Server->>SF_API: GET /services/data/v60.0/query/?q=SELECT ... FROM Account LIMIT 20
    SF_API-->>Server: Returns SOQL records
    Server-->>Client: Returns JSON records
```

---

## 📊 Standard Objects & Fields Schema

| Object | Display Fields (Min 5, Max 10) | Type / Format |
| :--- | :--- | :--- |
| **Account** | Name, Type, Industry, Phone, Website, Annual Revenue, Billing City | Text, Picklist, Currency, URL, Phone |
| **Opportunity**| Name, Stage, Amount, Close Date, Type, Lead Source, Probability | Text, Picklist, Currency, Date, Number |
| **Lead** | First Name, Last Name, Company, Email, Phone, Status, Job Title | Text, Picklist, Email, Phone |
| **Contact** | First Name, Last Name, Email, Phone, Title, Department, Lead Source | Text, Picklist, Email, Phone |
| **Case** | Case Number, Subject, Status, Priority, Origin, Type, Description | Text, Picklist, Textarea |

---

## 🧪 Testing Infinite Scroll & CRUD

1. **Scroll Pagination**:
   - Scroll down to the bottom of the table.
   - When the end of the 20 visible records is reached, a subtle loading badge appears (`Loading next 20 records on scroll end...`).
   - The next 20 records are automatically fetched and appended.
2. **Create Record**:
   - Click **"+ New [Object]"**.
   - Fill in the required fields and submit. The record appears at the top.
3. **View Record**:
   - Click the **Eye icon (👁️)** on any row to open full read-only record details.
4. **Edit Record**:
   - Click the **Pencil icon (✏️)** on any row, modify values, and click **"Save Changes"**.
5. **Delete Record**:
   - Click the **Trash icon (🗑️)** on any row, review the confirmation prompt, and confirm deletion.
6. **Search / Filter**:
   - Use the filter input to quickly search records by text across all fields.

---

## 📁 Project Structure

```
.
├── .env.example               # Template environment configuration
├── .env                       # Active environment variables
├── package.json               # Root scripts (install-all, dev, build)
├── README.md                  # Complete documentation & setup instructions
├── server/                    # Node.js / Express Backend
│   ├── package.json           # Server dependencies (express, axios, cookie-session)
│   ├── server.js              # Server entry point & static file routing
│   ├── config.js              # Environment settings & Salesforce constants
│   ├── salesforceClient.js    # OAuth 2.0 token exchange & REST API client
│   ├── mockData.js            # In-memory mock store & object field schemas
│   └── routes/
│       ├── authRoutes.js      # OAuth login, callback, status, mode toggle, logout
│       └── salesforceRoutes.js# CRUD endpoints for standard objects
└── client/                    # React Frontend
    ├── index.html             # HTML entry point with Salesforce branding
    ├── vite.config.js         # Vite configuration with /api proxy
    ├── tailwind.config.js     # Tailwind CSS theme configuration
    ├── package.json           # Client dependencies
    └── src/
        ├── main.jsx           # React DOM root
        ├── App.jsx            # Main application state & layout orchestrator
        ├── index.css          # Tailwind directives & custom scrollbars
        ├── services/
        │   └── api.js         # REST API client wrapper
        └── components/
            ├── Navbar.jsx            # Header, OAuth login, mode switcher, guide
            ├── ObjectSelector.jsx    # Central 5-object dropdown, search, create
            ├── RecordTable.jsx       # Dynamic fields, infinite scroll, actions
            ├── RecordModal.jsx       # Dynamic view/create/edit modal
            ├── DeleteConfirmModal.jsx# Delete confirmation prompt
            ├── SetupGuideModal.jsx   # Interactive guide for Dev Org & Client App
            └── Toast.jsx             # Operation feedback notifications
```

---

## 📜 License
Developed for Assignment #1: Associate Software Engineer. All rights reserved.
