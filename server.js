<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Ledger — Business Management & Accounting Suite</title>
  <style>
    :root {
      --bg: #0f172a;
      --surface: #1e293b;
      --surface-2: #273549;
      --border: #334155;
      --text: #f8fafc;
      --muted: #94a3b8;
      --primary: #10b981;
      --primary-hover: #059669;
      --accent: #3b82f6;
      --danger: #ef4444;
      --radius: 12px;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; }
    body { background: var(--bg); color: var(--text); min-height: 100vh; }
    button { cursor: pointer; border: none; border-radius: 8px; font-weight: 600; transition: 0.15s; }
    input, select, textarea {
      width: 100%; padding: 10px 12px; border-radius: 8px; border: 1px solid var(--border);
      background: var(--bg); color: var(--text); font-size: 14px;
    }
    input:focus, select:focus, textarea:focus { outline: 2px solid var(--primary); border-color: transparent; }
    label { display: block; font-size: 13px; color: var(--muted); margin-bottom: 5px; font-weight: 500; }

    .btn-primary { background: var(--primary); color: #052e16; padding: 10px 16px; }
    .btn-primary:hover { background: var(--primary-hover); color: #fff; }
    .btn-secondary { background: var(--surface-2); color: var(--text); padding: 9px 14px; border: 1px solid var(--border); }
    .btn-secondary:hover { background: var(--border); }
    .btn-danger { background: rgba(239,68,68,0.15); color: #fca5a5; padding: 7px 10px; border: 1px solid rgba(239,68,68,0.3); }
    .btn-sm { padding: 6px 10px; font-size: 12px; }

    .landing-nav {
      display: flex; justify-content: space-between; align-items: center;
      padding: 18px 6%; border-bottom: 1px solid var(--border); background: rgba(15,23,42,0.95);
      position: sticky; top: 0; z-index: 20;
    }
    .brand { display: flex; align-items: center; gap: 10px; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
    .brand-badge {
      width: 34px; height: 34px; border-radius: 9px; background: var(--primary); color: #052e16;
      display: grid; place-items: center; font-weight: 900; font-size: 18px;
    }
    .hero {
      max-width: 1120px; margin: 0 auto; padding: 48px 20px 40px;
      display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 36px; align-items: center;
    }
    @media (max-width: 860px) { .hero { grid-template-columns: 1fr; padding-top: 28px; } }
    .hero h1 { font-size: clamp(28px, 4vw, 44px); line-height: 1.15; margin-bottom: 16px; }
    .hero h1 span { color: var(--primary); }
    .hero p { color: var(--muted); font-size: 16px; line-height: 1.6; margin-bottom: 20px; }
    .feature-pills { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }
    .pill {
      background: var(--surface); border: 1px solid var(--border); padding: 6px 12px;
      border-radius: 999px; font-size: 13px; color: #cbd5e1;
    }
    .admin-box {
      background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius);
      padding: 16px; margin-bottom: 16px; font-size: 13px; line-height: 1.6;
    }
    .admin-box code { background: var(--bg); padding: 2px 6px; border-radius: 4px; color: #6ee7b7; }
    .auth-card {
      background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius);
      padding: 26px; box-shadow: 0 20px 40px rgba(0,0,0,0.35);
    }
    .auth-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 20px; background: var(--bg); padding: 5px; border-radius: 10px; }
    .auth-tab { padding: 9px; background: transparent; color: var(--muted); border-radius: 7px; }
    .auth-tab.active { background: var(--surface-2); color: var(--text); }
    .form-group { margin-bottom: 14px; }
    .alert { padding: 10px 12px; border-radius: 8px; font-size: 13px; margin-bottom: 14px; display: none; }
    .alert.error { display: block; background: rgba(239,68,68,0.15); border: 1px solid var(--danger); color: #fecaca; }
    .alert.info { display: block; background: rgba(59,130,246,0.15); border: 1px solid var(--accent); color: #bfdbfe; }

    .app-shell { display: none; min-height: 100vh; }
    .sidebar {
      width: 250px; background: var(--surface); border-right: 1px solid var(--border);
      padding: 20px 14px; display: flex; flex-direction: column; position: fixed; top: 0; bottom: 0; left: 0;
      z-index: 30; transition: transform 0.2s;
    }
    .nav-list { margin-top: 22px; display: flex; flex-direction: column; gap: 5px; flex: 1; overflow-y: auto; }
    .nav-item {
      display: flex; align-items: center; gap: 10px; padding: 11px 12px; border-radius: 9px;
      background: transparent; color: var(--muted); text-align: left; font-size: 14px; width: 100%;
    }
    .nav-item:hover { background: var(--surface-2); color: var(--text); }
    .nav-item.active { background: rgba(16,185,129,0.15); color: var(--primary); border: 1px solid rgba(16,185,129,0.3); }
    .main-area { margin-left: 250px; padding: 22px 26px; width: calc(100% - 250px); }
    .topbar {
      display: flex; justify-content: space-between; align-items: center; gap: 12px;
      margin-bottom: 22px; flex-wrap: wrap;
    }
    .mobile-menu-btn { display: none; }
    @media (max-width: 900px) {
      .sidebar { transform: translateX(-100%); }
      .sidebar.open { transform: translateX(0); }
      .main-area { margin-left: 0; width: 100%; padding: 16px; }
      .mobile-menu-btn { display: inline-flex; }
    }

    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-bottom: 24px; }
    .kpi-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 18px; }
    .kpi-label { font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.5px; }
    .kpi-val { font-size: 24px; font-weight: 800; margin-top: 6px; }
    .kpi-sub { font-size: 12px; color: var(--primary); margin-top: 4px; }

    .toolbar {
      display: flex; justify-content: space-between; align-items: center; gap: 10px;
      flex-wrap: wrap; margin-bottom: 16px; background: var(--surface); padding: 14px;
      border-radius: var(--radius); border: 1px solid var(--border);
    }
    .toolbar-left { display: flex; gap: 10px; flex-wrap: wrap; flex: 1; min-width: 240px; }
    .toolbar-right { display: flex; gap: 8px; flex-wrap: wrap; }
    .table-wrap {
      background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius);
      overflow-x: auto;
    }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th, td { padding: 12px 14px; text-align: left; border-bottom: 1px solid var(--border); vertical-align: middle; }
    th { background: var(--surface-2); color: var(--muted); font-size: 12px; text-transform: uppercase; }
    tr:hover td { background: rgba(255,255,255,0.02); }
    .badge { padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; background: var(--surface-2); }
    .badge-green { background: rgba(16,185,129,0.18); color: #6ee7b7; }
    .badge-blue { background: rgba(59,130,246,0.18); color: #93c5fd; }

    .modal-backdrop {
      position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: none;
      place-items: center; padding: 16px; z-index: 50; overflow-y: auto;
    }
    .modal-backdrop.open { display: grid; }
    .modal {
      background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius);
      width: 100%; max-width: 640px; padding: 22px; max-height: 92vh; overflow-y: auto;
    }
    .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    @media (max-width: 600px) { .grid-2 { grid-template-columns: 1fr; } }
    .att-chip {
      display: inline-flex; align-items: center; gap: 6px; background: var(--bg);
      border: 1px solid var(--border); padding: 5px 10px; border-radius: 7px; font-size: 12px; margin: 4px 4px 0 0;
    }
  </style>
</head>
<body>

  <div id="landingPage">
    <header class="landing-nav">
      <div class="brand">
        <div class="brand-badge">L</div>
        <span>Ledger</span>
      </div>
      <div style="display:flex; gap:10px;">
        <button type="button" class="btn-secondary" id="navLoginBtn">Log In</button>
        <button type="button" class="btn-primary" id="navRegisterBtn">Create Account</button>
      </div>
    </header>

    <section class="hero">
      <div>
        <h1>All Your Business <span>Ledgers, Cashbooks &amp; Documents</span> in One Workspace.</h1>
        <p>
          Log in with your Super Admin credentials or create a new account to manage Cashbook, Ledgers,
          Balance Sheet, Stock Evaluation, Receipts, Catalogs, and Business Documents with file/image attachments and downloads.
        </p>
        <div class="feature-pills">
          <span class="pill">Cashbook &amp; Ledgers</span>
          <span class="pill">Balance Sheet</span>
          <span class="pill">Stock Evaluation</span>
          <span class="pill">Receipts &amp; Vouchers</span>
          <span class="pill">Product Catalogs</span>
          <span class="pill">Files, Images &amp; Downloads</span>
        </div>

        <div class="admin-box">
          <strong>Super Admin Credentials</strong><br />
          Email: <code>admin@ledger.local</code><br />
          Password: <code>LedgerAdmin#2026</code><br />
          <button type="button" class="btn-secondary btn-sm" id="fillAdminBtn" style="margin-top:8px;">Fill Super Admin Login</button>
        </div>

        <div id="dbStatusBanner" class="alert info"></div>
      </div>

      <div class="auth-card">
        <div class="auth-tabs">
          <button type="button" id="tabLogin" class="auth-tab active">Log In</button>
          <button type="button" id="tabRegister" class="auth-tab">Create Account</button>
        </div>

        <div id="authAlert" class="alert"></div>

        <form id="loginForm">
          <div class="form-group">
            <label for="loginEmail">Email Address</label>
            <input type="email" id="loginEmail" placeholder="admin@ledger.local" required />
          </div>
          <div class="form-group">
            <label for="loginPassword">Password</label>
            <input type="password" id="loginPassword" placeholder="Enter password" required />
          </div>
          <button type="submit" class="btn-primary" id="loginSubmitBtn" style="width:100%; margin-top:6px;">Log In to Ledger</button>
        </form>

        <form id="registerForm" style="display:none;">
          <div class="form-group">
            <label for="regBusiness">Business / Company Name</label>
            <input type="text" id="regBusiness" placeholder="e.g. Nyamira General Supplies" required />
          </div>
          <div class="form-group">
            <label for="regName">Your Full Name</label>
            <input type="text" id="regName" placeholder="e.g. Caleb Orandi" required />
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label for="regEmail">Email Address</label>
              <input type="email" id="regEmail" placeholder="you@business.com" required />
            </div>
            <div class="form-group">
              <label for="regCurrency">Currency</label>
              <select id="regCurrency">
                <option value="KES">KES (Kenyan Shilling)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="UGX">UGX</option>
                <option value="TZS">TZS</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label for="regPassword">Create Password</label>
            <input type="password" id="regPassword" minlength="6" placeholder="Minimum 6 characters" required />
          </div>
          <button type="submit" class="btn-primary" id="registerSubmitBtn" style="width:100%; margin-top:6px;">Create Account</button>
        </form>
      </div>
    </section>
  </div>

  <div id="appShell" class="app-shell">
    <aside id="sidebar" class="sidebar">
      <div class="brand">
        <div class="brand-badge">L</div>
        <div>
          <div>Ledger</div>
          <div id="sidebarBizName" style="font-size:11px; color:var(--muted); font-weight:500;">Business Suite</div>
        </div>
      </div>

      <nav class="nav-list">
        <button type="button" class="nav-item active" data-view="dashboard">Dashboard</button>
        <button type="button" class="nav-item" data-view="cashbook">Cashbook</button>
        <button type="button" class="nav-item" data-view="ledgers">Ledgers</button>
        <button type="button" class="nav-item" data-view="balancesheet">Balance Sheet</button>
        <button type="button" class="nav-item" data-view="stock">Stock Evaluation</button>
        <button type="button" class="nav-item" data-view="receipts">Receipts</button>
        <button type="button" class="nav-item" data-view="catalogs">Catalogs</button>
        <button type="button" class="nav-item" data-view="documents">Business Documents</button>
      </nav>

      <div style="border-top:1px solid var(--border); padding-top:12px;">
        <div id="sidebarUserEmail" style="font-size:12px; color:var(--muted); margin-bottom:8px; word-break:break-all;"></div>
        <button type="button" class="btn-secondary" id="logoutBtn" style="width:100%;">Log Out</button>
      </div>
    </aside>

    <main class="main-area">
      <div class="topbar">
        <div style="display:flex; align-items:center; gap:10px;">
          <button type="button" class="btn-secondary mobile-menu-btn" id="mobileMenuBtn">Menu</button>
          <div>
            <h2 id="pageTitle" style="font-size:22px;">Dashboard</h2>
            <p id="pageSubtitle" style="font-size:13px; color:var(--muted);">Real-time overview of your business finances &amp; documents</p>
          </div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn-secondary" id="exportCsvBtn">Download CSV</button>
          <button type="button" class="btn-primary" id="primaryAddBtn">+ Add Entry</button>
        </div>
      </div>

      <section id="dashboardView">
        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">Net Cash Balance</div>
            <div class="kpi-val" id="kpiCash">0.00</div>
            <div class="kpi-sub" id="kpiCashSub">In: 0 | Out: 0</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Stock Valuation</div>
            <div class="kpi-val" id="kpiStock">0.00</div>
            <div class="kpi-sub">Closing inventory value</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Receipts Recorded</div>
            <div class="kpi-val" id="kpiReceipts">0.00</div>
            <div class="kpi-sub">Total invoiced / receipted</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Balance Sheet Assets</div>
            <div class="kpi-val" id="kpiAssets">0.00</div>
            <div class="kpi-sub" id="kpiLiabilitiesSub">Liabilities: 0</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Saved Documents</div>
            <div class="kpi-val" id="kpiDocs">0</div>
            <div class="kpi-sub">Across all modules</div>
          </div>
        </div>

        <div class="toolbar">
          <strong>Quick Create Business Document</strong>
          <div class="toolbar-right">
            <button type="button" class="btn-secondary btn-sm" data-quick="cashbook">+ Cashbook Entry</button>
            <button type="button" class="btn-secondary btn-sm" data-quick="ledgers">+ Ledger Entry</button>
            <button type="button" class="btn-secondary btn-sm" data-quick="balancesheet">+ Balance Sheet Item</button>
            <button type="button" class="btn-secondary btn-sm" data-quick="stock">+ Stock Item</button>
            <button type="button" class="btn-secondary btn-sm" data-quick="receipts">+ Receipt</button>
            <button type="button" class="btn-secondary btn-sm" data-quick="catalogs">+ Catalog Product</button>
            <button type="button" class="btn-secondary btn-sm" data-quick="documents">+ Business Doc</button>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Module</th>
                <th>Title / Particulars</th>
                <th>Party / Account</th>
                <th>Amount / Value</th>
                <th>Attachments</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="recentTableBody">
              <tr><td colspan="7" style="text-align:center; color:var(--muted);">Loading records...</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="moduleView" style="display:none;">
        <div id="moduleSummaryBar" class="kpi-grid" style="margin-bottom:16px;"></div>

        <div class="toolbar">
          <div class="toolbar-left">
            <input type="text" id="searchInput" placeholder="Search by title, reference, party, or notes..." style="max-width:320px;" />
            <select id="statusFilter" style="max-width:170px;">
              <option value="">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Asset">Asset</option>
              <option value="Liability">Liability</option>
              <option value="Equity">Equity</option>
            </select>
          </div>
          <div class="toolbar-right">
            <button type="button" class="btn-secondary btn-sm" id="printReportBtn">Print / Save PDF</button>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead id="moduleTableHead"></thead>
            <tbody id="moduleTableBody"></tbody>
          </table>
        </div>
      </section>
    </main>
  </div>

  <div id="recordModal" class="modal-backdrop">
    <div class="modal">
      <div class="modal-header">
        <h3 id="modalTitle">Add Business Entry</h3>
        <button type="button" class="btn-secondary btn-sm" id="closeModalBtn">X</button>
      </div>

      <form id="recordForm">
        <input type="hidden" id="editRecordId" />
        <div class="grid-2">
          <div class="form-group">
            <label for="recModule">Section / Module</label>
            <select id="recModule">
              <option value="cashbook">Cashbook</option>
              <option value="ledgers">Ledgers</option>
              <option value="balancesheet">Balance Sheet</option>
              <option value="stock">Stock Evaluation</option>
              <option value="receipts">Receipts</option>
              <option value="catalogs">Catalogs</option>
              <option value="documents">Business Documents</option>
            </select>
          </div>
          <div class="form-group">
            <label for="recDate">Date</label>
            <input type="date" id="recDate" required />
          </div>
        </div>

        <div class="grid-2">
          <div class="form-group">
            <label for="recTitle" id="lblTitle">Title / Particulars</label>
            <input type="text" id="recTitle" placeholder="e.g. Client Payment / Office Rent" required />
          </div>
  
