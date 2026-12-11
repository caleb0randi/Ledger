const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'ledger_super_admin_secret_2026';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@ledger.local';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'LedgerAdmin#2026';
const ADMIN_NAME = process.env.ADMIN_NAME || 'Super Admin';
const ADMIN_BUSINESS = process.env.ADMIN_BUSINESS || 'Ledger HQ';

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'ledger-store.json');

app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 }
});

function newId() {
  return crypto.randomBytes(12).toString('hex');
}

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = { users: [], records: [] };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
  }
  const store = readStoreRaw();
  const normalizedAdminEmail = ADMIN_EMAIL.toLowerCase().trim();
  if (!store.users.some((u) => u.email === normalizedAdminEmail)) {
    const passwordHash = bcrypt.hashSync(ADMIN_PASSWORD, 10);
    store.users.push({
      _id: newId(),
      role: 'superadmin',
      businessName: ADMIN_BUSINESS,
      fullName: ADMIN_NAME,
      email: normalizedAdminEmail,
      passwordHash,
      currency: 'KES',
      createdAt: new Date().toISOString()
    });
    writeStore(store);
  }
}

function readStoreRaw() {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      records: Array.isArray(parsed.records) ? parsed.records : []
    };
  } catch (e) {
    return { users: [], records: [] };
  }
}

function readStore() {
  ensureStore();
  return readStoreRaw();
}

function writeStore(data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function sanitizeRecord(record) {
  return {
    ...record,
    attachments: (record.attachments || []).map(({ dataBase64, ...rest }) => rest)
  };
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Authentication required' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
  }
}

app.get('/api/health', (req, res) => {
  ensureStore();
  res.json({ status: 'ok', storage: 'local-json-no-mongodb', superAdminEmail: ADMIN_EMAIL });
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { businessName, fullName, email, password, currency } = req.body || {};
    if (!businessName || !fullName || !email || !password) {
      return res.status(400).json({ error: 'Business name, full name, email, and password are required.' });
    }

    const store = readStore();
    const normalizedEmail = String(email).toLowerCase().trim();
    if (store.users.some((u) => u.email === normalizedEmail)) {
      return res.status(409).json({ error: 'An account with this email already exists. Try logging in instead.' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = {
      _id: newId(),
      role: 'user',
      businessName: String(businessName).trim(),
      fullName: String(fullName).trim(),
      email: normalizedEmail,
      passwordHash,
      currency: currency || 'KES',
      createdAt: new Date().toISOString()
    };

    store.users.push(user);
    writeStore(store);

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '14d' });
    res.status(201).json({
      token,
      user: {
        id: user._id,
        role: user.role,
        businessName: user.businessName,
        fullName: user.fullName,
        email: user.email,
        currency: user.currency
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to create account.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const store = readStore();
    const normalizedEmail = String(email).toLowerCase().trim();
    const user = store.users.find((u) => u.email === normalizedEmail);
    if (!user) return res.status(401).json({ error: 'Invalid email or password.' });

    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Invalid email or password.' });

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '14d' });
    res.json({
      token,
      user: {
        id: user._id,
        role: user.role || 'user',
        businessName: user.businessName,
        fullName: user.fullName,
        email: user.email,
        currency: user.currency
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Login failed.' });
  }
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
  const store = readStore();
  const user = store.users.find((u) => u._id === req.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { passwordHash, ...safeUser } = user;
  res.json({ user: { ...safeUser, id: safeUser._id } });
});

app.get('/api/dashboard', authMiddleware, (req, res) => {
  const store = readStore();
  const userRecords = store.records
    .filter((r) => r.userId === req.userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  let cashIn = 0;
  let cashOut = 0;
  let stockValue = 0;
  let totalAssets = 0;
  let totalLiabilities = 0;
  let receiptsTotal = 0;

  userRecords.forEach((r) => {
    if (r.module === 'cashbook') {
      cashIn += Number(r.amountIn) || 0;
      cashOut += Number(r.amountOut) || 0;
    } else if (r.module === 'stock') {
      stockValue += Number(r.totalValue) || 0;
    } else if (r.module === 'balancesheet') {
      if ((r.category || '').toLowerCase().includes('asset') || r.status === 'Asset') {
        totalAssets += Number(r.totalValue || r.amountIn) || 0;
      } else {
        totalLiabilities += Number(r.totalValue || r.amountOut) || 0;
      }
    } else if (r.module === 'receipts') {
      receiptsTotal += Number(r.totalValue || r.amountIn) || 0;
    }
  });

  res.json({
    metrics: {
      cashBalance: cashIn - cashOut,
      cashIn,
      cashOut,
      stockValue,
      totalAssets,
      totalLiabilities,
      receiptsTotal,
      totalDocuments: userRecords.length
    },
    recent: userRecords.slice(0, 8).map(sanitizeRecord)
  });
});

app.get('/api/records', authMiddleware, (req, res) => {
  const store = readStore();
  const list = store.records
    .filter((r) => r.userId === req.userId && (!req.query.module || r.module === req.query.module))
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || new Date(b.createdAt) - new Date(a.createdAt))
    .map(sanitizeRecord);
  res.json({ records: list });
});

app.get('/api/records/:id', authMiddleware, (req, res) => {
  const store = readStore();
  const record = store.records.find((r) => r._id === req.params.id && r.userId === req.userId);
  if (!record) return res.status(404).json({ error: 'Record not found' });
  res.json({ record });
});

app.post('/api/records', authMiddleware, upload.array('files', 6), (req, res) => {
  const body = req.body || {};
  const attachments = (req.files || []).map((file) => ({
    _id: newId(),
    filename: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
    dataBase64: file.buffer.toString('base64'),
    uploadedAt: new Date().toISOString()
  }));

  const amountIn = Number(body.amountIn) || 0;
  const amountOut = Number(body.amountOut) || 0;
  const quantity = Number(body.quantity) || 0;
  const unitCost = Number(body.unitCost) || 0;
  const totalValue =
    body.totalValue !== undefined && body.totalValue !== ''
      ? Number(body.totalValue)
      : body.module === 'stock'
      ? quantity * unitCost
      : amountIn || amountOut;

  const now = new Date().toISOString();
  const record = {
    _id: newId(),
    userId: req.userId,
    module: body.module || 'documents',
    title: body.title || 'Untitled Entry',
    reference: body.reference || '',
    category: body.category || '',
    date: body.date || now.split('T')[0],
    status: body.status || 'Active',
    amountIn,
    amountOut,
    quantity,
    unitCost,
    totalValue,
    party: body.party || '',
    notes: body.notes || '',
    attachments,
    createdAt: now,
    updatedAt: now
  };

  const store = readStore();
  store.records.push(record);
  writeStore(store);

  res.status(201).json({ record: sanitizeRecord(record) });
});

app.put('/api/records/:id', authMiddleware, upload.array('files', 6), (req, res) => {
  const store = readStore();
  const record = store.records.find((r) => r._id === req.params.id && r.userId === req.userId);
  if (!record) return res.status(404).json({ error: 'Record not found' });

  const body = req.body || {};
  if (body.module !== undefined) record.module = body.module;
  if (body.title !== undefined) record.title = body.title;
  if (body.reference !== undefined) record.reference = body.reference;
  if (body.category !== undefined) record.category = body.category;
  if (body.date !== undefined) record.date = body.date;
  if (body.status !== undefined) record.status = body.status;
  if (body.amountIn !== undefined) record.amountIn = Number(body.amountIn) || 0;
  if (body.amountOut !== undefined) record.amountOut = Number(body.amountOut) || 0;
  if (body.quantity !== undefined) record.quantity = Number(body.quantity) || 0;
  if (body.unitCost !== undefined) record.unitCost = Number(body.unitCost) || 0;
  if (body.party !== undefined) record.party = body.party;
  if (body.notes !== undefined) record.notes = body.notes;

  if (body.totalValue !== undefined && body.totalValue !== '') {
    record.totalValue = Number(body.totalValue) || 0;
  } else if (record.module === 'stock') {
    record.totalValue = record.quantity * record.unitCost;
  }

  if (req.files && req.files.length > 0) {
    record.attachments = record.attachments || [];
    for (const file of req.files) {
      record.attachments.push({
        _id: newId(),
        filename: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        dataBase64: file.buffer.toString('base64'),
        uploadedAt: new Date().toISOString()
      });
    }
  }

  record.updatedAt = new Date().toISOString();
  writeStore(store);

  res.json({ record: sanitizeRecord(record) });
});

app.delete('/api/records/:id', authMiddleware, (req, res) => {
  const store = readStore();
  const idx = store.records.findIndex((r) => r._id === req.params.id && r.userId === req.userId);
  if (idx === -1) return res.status(404).json({ error: 'Record not found' });
  store.records.splice(idx, 1);
  writeStore(store);
  res.json({ success: true });
});

app.get('/api/records/:id/attachments/:attId', authMiddleware, (req, res) => {
  const store = readStore();
  const record = store.records.find((r) => r._id === req.params.id && r.userId === req.userId);
  if (!record) return res.status(404).json({ error: 'Record not found' });

  const att = (record.attachments || []).find((a) => a._id === req.params.attId);
  if (!att) return res.status(404).json({ error: 'Attachment not found' });

  const buffer = Buffer.from(att.dataBase64, 'base64');
  res.setHeader('Content-Type', att.mimetype || 'application/octet-stream');
  const disposition = req.query.inline === '1' ? 'inline' : 'attachment';
  res.setHeader('Content-Disposition', `${disposition}; filename="${encodeURIComponent(att.filename)}"`);
  res.send(buffer);
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

ensureStore();
app.listen(PORT, () => {
  console.log(`Ledger server running on port ${PORT} | Super Admin: ${ADMIN_EMAIL}`);
});
                                         
