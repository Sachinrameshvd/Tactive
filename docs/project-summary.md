# ExpenseOS: Multi-Approver Expense System Summary

## 1. Project Overview
ExpenseOS is a multi-approver enterprise expense reimbursement platform. It combines a sequential approval state machine, multi-currency handling, and a Google Gemini AI Policy Auditor to streamline expense management for companies.

---

## 2. The Problem Statement
In corporate finance, traditional expense reimbursement processes suffer from three major pain points:
1. Executive Fatigue (Routing Bottlenecks): Requiring C-level executives or Directors to review trivial $15 coffee or taxi receipts wastes valuable executive time.
2. Financial Risk Exposure: Allowing expensive $3,000 international flights or server hardware to be approved by a single first-line manager creates massive financial risk and compliance exposure.
3. Human Policy Oversight & Fraud: Human managers frequently miss policy breaches (such as alcohol purchases, non-business items, or meal costs exceeding the $50 cap) embedded inside expense descriptions.

---

## 3. The Solution
ExpenseOS solves all three problems by introducing an automated, server-enforced workflow:
- Sequential Approval State Machine: Dynamically routes claims through 1-tier, 2-tier, or 3-tier approval chains based on the evaluated USD-equivalent amount.
- Real-Time AI Policy Auditor (Google Gemini RAG): Automatically analyzes claim descriptions upon submission using Google Gemini AI to flag policy violations (e.g. alcohol purchases, meal overages) and displays glowing warning badges to approvers.
- Multi-Currency USD Equivalent Engine: Converts foreign currencies (USD, EUR, GBP) at fixed rates so all threshold rules evaluate accurately regardless of local currency.
- Unalterable Audit Trail: Records every single action (submitted, approved, rejected, resubmitted) with timestamps, actor IDs, and currency calculations.

---

## 4. How the Approval State Machine Works
Claims are routed automatically based on their USD-equivalent valuation:

- Below $500 USD (1 Step): Employee Submit -> Manager Approve -> APPROVED
- $500 to $2000 USD (2 Steps): Employee Submit -> Manager Approve -> Finance Approve -> APPROVED
- Above $2000 USD (3 Steps): Employee Submit -> Manager Approve -> Finance Approve -> Director Approve -> APPROVED

### Key Rules Enforced by Backend:
- Segregation of Duties: Approvers can never approve their own claims (returns 403 Forbidden).
- Out-of-Turn Protection: A Director or Finance manager cannot jump ahead and approve a claim out of sequence.
- Rejection & Workflow Reset: If any approver rejects a claim, it transitions to REJECTED. When the employee edits and resubmits it, the workflow resets back to Tier 1 (Manager) for full re-evaluation.

---

## 5. How the AI Policy Auditor Works
1. Submission Interception: When an employee submits a claim, the backend sends the description and amount to Google Gemini AI (@google/genai).
2. Policy Verification (RAG Context): Gemini evaluates the description against company policies:
   - Rule 1: No alcohol purchases (wine, cocktails, beer).
   - Rule 2: Individual meals capped at $50 USD.
   - Rule 3: Must have a valid business justification.
3. Structured Response: Gemini returns structured JSON:
   {
     "status": "FLAGGED",
     "reason": "Contains alcohol purchase (cocktails) which violates company policy."
   }
4. Dashboard Warning: The manager sees a glowing AI FLAGGED badge and explanation on their dashboard before deciding whether to approve or reject.

---

## 6. Technology Stack
- Frontend: React + Vite + Tailwind CSS v4 + Lucide Icons (Sleek dark theme).
- Backend: Node.js + Express (REST API + Server-side state machine).
- AI Integration: Google Gemini AI SDK (@google/genai).
- Database: SQLite (sqlite3 with dynamic migrations).
- Testing: Jest + Supertest (10/10 passing integration tests).

---

## 7. 60-Second Interview Elevator Pitch
"I built ExpenseOS, an enterprise expense reimbursement system that solves corporate financial bottlenecks and compliance risks. 

Instead of manually routing every receipt, ExpenseOS uses a server-side state machine that automatically escalates claims based on USD thresholds—under $500 requires 1 approval step, up to $2,000 requires 2 steps, and over $2,000 requires 3 steps up to the Director.

To prevent policy fraud, I integrated Google Gemini AI as a RAG policy auditor. When an employee submits a claim, Gemini scans the description in real-time, catching policy breaches like hidden alcohol purchases or meal limit overages, flagging them directly for managers. 

The entire backend is covered by a 100% green Jest integration test suite verifying multi-currency conversions, segregation of duties, and rejection workflow resets."
