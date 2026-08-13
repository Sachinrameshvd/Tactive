# Multi-Approver Expense Reimbursement System with AI Policy Auditor

A multi-approver expense reimbursement system built with a React/Vite frontend (Tailwind CSS v4 with animated glassmorphism aesthetic) and a Node.js/Express backend with SQLite, featuring multi-currency conversion, sequential role-based approval thresholds, and an automated **RAG-based AI Policy Auditor** powered by Google Gemini AI.

---

## 🌟 Key Features

1. **Sequential Role-Based Approval Flow**:
   - `< $500 USD`: Approved after 1 step (Manager).
   - `$500 – $2000 USD`: Approved after 2 steps (Manager → Finance).
   - `> $2000 USD`: Approved after 3 steps (Manager → Finance → Director).
2. **AI Policy Auditor (RAG Compliance Agent)**:
   - Evaluates claims automatically using Google Gemini AI against company policies.
   - Flags policy violations (e.g. alcohol purchases, meal limits > $50) in real-time with visual warning badges.
   - Explains non-compliant claims directly to approvers on their dashboard.
3. **Multi-Currency Threshold Routing**:
   - Supports `USD`, `EUR` (1.1x rate), and `GBP` (1.3x rate).
   - Converts amounts to USD equivalents for threshold calculation while maintaining original currency tracking.
4. **Top 1% Animated Glassmorphism UI**:
   - Built with Tailwind CSS v4, Lucide Icons, and custom CSS keyframe animations.
   - Features animated glowing backgrounds, metallic text shimmers, floating panels, and activity timelines.
5. **Segregation of Duties & Self-Approval Protection**:
   - Approvers cannot approve their own submitted claims.
6. **Rejection & Resubmission Reset**:
   - Rejected claims can be updated and resubmitted, resetting the approval workflow back to the Manager level.
7. **Full Unalterable Audit Trail**:
   - Records every action (submit, approve, reject, resubmit, AI audit) with timestamps and role details.

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18+)
- Gemini API Key (optional for AI audit fallback)

### 1. Setup & Run Backend
```bash
cd app/backend
npm install
cp ../../.env.example .env
```
*(Add your Gemini API key `GEMINI_API_KEY=your_key` in `.env` if desired)*

Start backend server:
```bash
node server.js
```
The backend starts on `http://localhost:3001`.

### 2. Setup & Run Frontend
Open a new terminal:
```bash
cd app/frontend
npm install
npm run dev
```
Open `http://localhost:5174` (or the URL displayed in the terminal) in your browser.

---

## 🔑 Test Accounts (Password: `password123` for all)

| Identity | Role | System Authority |
| :--- | :--- | :--- |
| `employee1` | Employee | Submits claims |
| `manager1` | Manager | First-line approvals (< $500 threshold) |
| `finance1` | Finance | Second-line approvals ($500 – $2000 threshold) |
| `director1` | Director | Executive approvals (> $2000 threshold) |
| `employee_manager` | Manager | Used to test self-approval blocking |

---

## 🧪 Running Automated Tests

To run the complete unit and integration test suite:

```bash
# Run test suite from project root
npx jest
```

### Test Suite Output
The test suite covers 10 comprehensive scenarios:
- Multi-tier sequential approval routing (`< $500`, `$500 - $2000`, `> $2000`).
- Self-approval restriction checks (`403 Forbidden`).
- Out-of-turn approval blocking.
- Multi-currency USD conversions (`GBP` and `EUR`).
- Rejection and workflow reset.
- Input validation.

For captured run logs (including deliberate red runs and green runs), refer to the `evidence/testing/` folder.

---

## 📁 Repository Structure

```
.
├── app/
│   ├── backend/             # Node.js + Express API server, SQLite database, Gemini AI
│   └── frontend/            # React + Vite + Tailwind CSS v4 Animated UI
├── deck/
│   └── presentation.md      # Marp presentation slides
├── docs/
│   ├── api.md               # API endpoints documentation
│   ├── architecture.md      # Architecture diagrams & state machine
│   ├── decisions.md         # Architectural Decision Records (ADRs)
│   ├── tooling.md           # Tooling & setup documentation
│   ├── user-guide.md        # Complete User Guide
│   └── video-script.md      # 5-minute video script & demo walkthrough
├── evidence/
│   ├── ai-change-loop.md    # AI Change Loop evidence document
│   └── testing/             # Red and Green test run outputs
├── tests/
│   └── backend.test.js      # Jest + Supertest test suite
└── README.md
```
