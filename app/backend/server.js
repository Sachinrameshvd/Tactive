const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { db, initDb } = require('./db');
const fs = require('fs');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();

const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;
const companyPolicyText = fs.readFileSync(path.join(__dirname, 'company_policy.txt'), 'utf-8');

async function evaluateClaimWithAI(description, usd_amount) {
  if (!ai) return { status: 'PASSED', reason: 'AI disabled (no API key)' };
  
  const prompt = `You are an AI Policy Auditor for Acme Corp.
Review the following expense claim against the company policy.
Company Policy:
${companyPolicyText}

Claim Description: "${description}"
Claim Amount (USD): $${usd_amount}

Respond ONLY with a valid JSON object in this format:
{
  "status": "PASSED" or "FLAGGED",
  "reason": "Brief explanation of why it passed or was flagged based on the policy."
}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    return JSON.parse(response.text);
  } catch (err) {
    console.error('AI Error:', err);
    return { status: 'PASSED', reason: 'AI Audit failed to run' };
  }
}


const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

// Middleware to authenticate JWT
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = decoded;
    next();
  });
};

const addAuditLog = (claim_id, actor_id, action, old_status, new_status, comment, currency = 'USD', usd_amount = null) => {
  return new Promise((resolve, reject) => {
    db.run(
      'INSERT INTO audit_logs (claim_id, actor_id, action, old_status, new_status, comment, currency, usd_amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [claim_id, actor_id, action, old_status, new_status, comment, currency, usd_amount],
      function (err) {
        if (err) reject(err);
        else resolve();
      }
    );
  });
};

const EXCHANGE_RATES = {
  USD: 1,
  EUR: 1.1,
  GBP: 1.3
};

// Login
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  db.get('SELECT * FROM users WHERE username = ?', [username], async (err, user) => {
    if (err || !user) return res.status(401).json({ error: 'Invalid credentials' });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET);
    res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
  });
});

// Submit/Resubmit a claim
app.post('/api/claims', authenticate, async (req, res) => {
  const { amount, description, claim_id, currency = 'USD' } = req.body;
  
  if (amount <= 0) return res.status(400).json({ error: 'Amount must be positive' });
  if (!description) return res.status(400).json({ error: 'Description is required' });
  if (!EXCHANGE_RATES[currency]) return res.status(400).json({ error: 'Invalid currency' });

  const usd_amount = amount * EXCHANGE_RATES[currency];

  const aiResult = await evaluateClaimWithAI(description, usd_amount);

  if (claim_id) {
    // Resubmit logic
    db.get('SELECT * FROM claims WHERE id = ? AND submitter_id = ?', [claim_id, req.user.id], (err, claim) => {
      if (err || !claim) return res.status(404).json({ error: 'Claim not found' });
      if (claim.status !== 'rejected') return res.status(400).json({ error: 'Only rejected claims can be resubmitted' });
      
      const newStatus = 'pending_manager';
      db.run('UPDATE claims SET amount = ?, description = ?, status = ?, currency = ?, usd_amount = ?, ai_audit_status = ?, ai_audit_reason = ? WHERE id = ?', 
        [amount, description, newStatus, currency, usd_amount, aiResult.status, aiResult.reason, claim_id], async (err) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        await addAuditLog(claim_id, req.user.id, 'resubmitted', claim.status, newStatus, 'Resubmitted claim', currency, usd_amount);
        res.json({ success: true, claim_id });
      });
    });
  } else {
    // New submission logic
    const status = 'pending_manager';
    db.run('INSERT INTO claims (submitter_id, amount, description, status, currency, usd_amount, ai_audit_status, ai_audit_reason) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [req.user.id, amount, description, status, currency, usd_amount, aiResult.status, aiResult.reason], function (err) {
      if (err) return res.status(500).json({ error: 'Database error' });
      const newClaimId = this.lastID;
      addAuditLog(newClaimId, req.user.id, 'submitted', null, status, 'Initial submission', currency, usd_amount).then(() => {
        res.json({ success: true, claim_id: newClaimId });
      });
    });
  }
});

// Get user's claims (submitted by them)
app.get('/api/my-claims', authenticate, (req, res) => {
  db.all('SELECT * FROM claims WHERE submitter_id = ? ORDER BY created_at DESC', [req.user.id], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(rows);
  });
});

// Get claims requiring approval from current user's role
app.get('/api/pending-approvals', authenticate, (req, res) => {
  let statusFilter = '';
  if (req.user.role === 'Manager') statusFilter = 'pending_manager';
  else if (req.user.role === 'Finance') statusFilter = 'pending_finance';
  else if (req.user.role === 'Director') statusFilter = 'pending_director';
  else return res.json([]); // Employees have nothing to approve

  db.all('SELECT c.*, u.username as submitter_name FROM claims c JOIN users u ON c.submitter_id = u.id WHERE c.status = ? AND c.submitter_id != ? ORDER BY c.created_at ASC', 
    [statusFilter, req.user.id], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(rows);
  });
});

// Approve a claim
app.post('/api/claims/:id/approve', authenticate, (req, res) => {
  const claimId = req.params.id;
  db.get('SELECT * FROM claims WHERE id = ?', [claimId], (err, claim) => {
    if (err || !claim) return res.status(404).json({ error: 'Claim not found' });
    if (claim.submitter_id === req.user.id) return res.status(403).json({ error: 'Cannot approve your own claim' });

    
    // Check if it's their turn
    let allowedToApprove = false;
    let nextStatus = '';
    
    // No fallback for pre-currency claims (will cause breakage!)
    const evalAmount = claim.usd_amount;
    
    if (req.user.role === 'Manager' && claim.status === 'pending_manager') {
      allowedToApprove = true;
      if (evalAmount < 500) nextStatus = 'approved';
      else nextStatus = 'pending_finance';
    } else if (req.user.role === 'Finance' && claim.status === 'pending_finance') {
      allowedToApprove = true;
      if (evalAmount <= 2000) nextStatus = 'approved';
      else nextStatus = 'pending_director';
    } else if (req.user.role === 'Director' && claim.status === 'pending_director') {
      allowedToApprove = true;
      nextStatus = 'approved';
    }

    if (!allowedToApprove) return res.status(403).json({ error: 'Not your turn to approve or incorrect role' });

    db.run('UPDATE claims SET status = ? WHERE id = ?', [nextStatus, claimId], async (err) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      await addAuditLog(claimId, req.user.id, 'approved', claim.status, nextStatus, `Approved by ${req.user.role}`, claim.currency, evalAmount);
      res.json({ success: true, newStatus: nextStatus });
    });
  });
});

// Reject a claim
app.post('/api/claims/:id/reject', authenticate, (req, res) => {
  const claimId = req.params.id;
  const { reason } = req.body;
  
  if (!reason) return res.status(400).json({ error: 'Rejection reason is required' });

  db.get('SELECT * FROM claims WHERE id = ?', [claimId], (err, claim) => {
    if (err || !claim) return res.status(404).json({ error: 'Claim not found' });
    if (claim.submitter_id === req.user.id) return res.status(403).json({ error: 'Cannot reject your own claim' });
    
    let allowedToReject = false;
    if (req.user.role === 'Manager' && claim.status === 'pending_manager') allowedToReject = true;
    else if (req.user.role === 'Finance' && claim.status === 'pending_finance') allowedToReject = true;
    else if (req.user.role === 'Director' && claim.status === 'pending_director') allowedToReject = true;

    if (!allowedToReject) return res.status(403).json({ error: 'Not your turn to reject or incorrect role' });

    db.run('UPDATE claims SET status = ? WHERE id = ?', ['rejected', claimId], async (err) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      await addAuditLog(claimId, req.user.id, 'rejected', claim.status, 'rejected', reason, claim.currency, claim.usd_amount || claim.amount);
      res.json({ success: true });
    });
  });
});

// Get audit logs for a claim
app.get('/api/claims/:id/audit', authenticate, (req, res) => {
  const claimId = req.params.id;
  db.all('SELECT a.*, u.username, u.role FROM audit_logs a JOIN users u ON a.actor_id = u.id WHERE a.claim_id = ? ORDER BY a.created_at ASC', 
    [claimId], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(rows);
  });
});

const PORT = process.env.PORT || 3001;

if (process.env.NODE_ENV !== 'test') {
  initDb().then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  });
}

module.exports = app;
