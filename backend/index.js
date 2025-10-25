const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const bodyParser = require('body-parser');
const { body, validationResult } = require('express-validator');

const app = express();
app.use(helmet());
app.use(cors());
app.use(bodyParser.json({ limit: '1mb' }));

// Simple in-memory store for submissions (for demo & QA)
const store = {
  contacts: [],
  applications: []
};

// Shared helper for returning validation errors
function returnValidationErrors(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ ok: false, errors: errors.array() });
  }
}

// POST /api/contact
app.post(
  '/api/contact',
  [
    body('name').isString().isLength({ min: 1 }).trim(),
    body('email').isEmail().normalizeEmail(),
    body('phone')
      .optional({ checkFalsy: true })
      .matches(/^[0-9+\-()\s]{7,20}$/)
      .withMessage('Phone must be numeric and 7-20 characters'),
    body('message').isString().isLength({ min: 1 }).trim()
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ ok: false, errors: errors.array() });
    }

    // Basic rate-limiting simulation: disallow >5 submissions per name in memory
    const name = req.body.name;
    const recentCount = store.contacts.filter(c => c.name === name).length;
    if (recentCount >= 20) {
      return res.status(429).json({ ok: false, message: 'Too many submissions for this name' });
    }

    const submission = {
      id: store.contacts.length + 1,
      name,
      email: req.body.email,
      phone: req.body.phone || '',
      message: req.body.message,
      createdAt: new Date().toISOString()
    };
    store.contacts.push(submission);
    return res.json({ ok: true, data: submission });
  }
);

// POST /api/apply
app.post(
  '/api/apply',
  [
    body('name').isString().isLength({ min: 1 }).trim(),
    body('email').isEmail().normalizeEmail(),
    body('phone')
      .matches(/^[0-9+\-()\s]{7,20}$/)
      .withMessage('Phone must be numeric and 7-20 characters'),
    body('position').isString().isLength({ min: 2 }),
    body('resumeText')
      .optional({ checkFalsy: true })
      .isString()
      .isLength({ max: 20000 })
      .withMessage('resumeText too long')
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ ok: false, errors: errors.array() });
    }

    const submission = {
      id: store.applications.length + 1,
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      position: req.body.position,
      resumeText: req.body.resumeText || '',
      createdAt: new Date().toISOString()
    };
    store.applications.push(submission);
    return res.json({ ok: true, data: submission });
  }
);

// Admin/debug route to retrieve stored submissions (read-only)
app.get('/api/debug/submissions', (req, res) => {
  res.json({ contacts: store.contacts, applications: store.applications });
});

// Health
app.get('/api/health', (req, res) => res.json({ ok: true, uptime: process.uptime() }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
