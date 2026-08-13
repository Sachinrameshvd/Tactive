# Architecture Document

## Overview
The Expense Reimbursement System is a full-stack web application built with a React/Vite frontend (Tailwind CSS v4 animated glassmorphism theme) and a Node.js/Express backend, using SQLite as the primary data store. The system supports multi-currency claims, automated AI compliance auditing via Google Gemini AI, and enforces sequential, role-based approval thresholds.

---

## High-Level Architecture

```mermaid
graph TD
    Client[React Frontend] -->|REST API| Server[Node.js / Express Backend]
    Server -->|sqlite3| DB[(SQLite Database)]
    Server -->|@google/genai| Gemini[Google Gemini AI Policy Auditor]
    Server --> Auth[JWT Authentication Middleware]
    Server --> StateMachine[Sequential Threshold Router]
```

---

## Data Models

### `users`
- `id` (INTEGER, PK): Unique identifier.
- `username` (TEXT, UNIQUE): Login username.
- `password` (TEXT): Bcrypt hashed password.
- `role` (TEXT): Employee, Manager, Finance, or Director.

### `claims`
- `id` (INTEGER, PK): Unique identifier.
- `submitter_id` (INTEGER, FK to users): The employee who submitted the claim.
- `amount` (REAL): Original amount of the claim.
- `currency` (TEXT): Currency code (`USD`, `EUR`, `GBP`). Defaults to `USD`.
- `usd_amount` (REAL): USD equivalent evaluated at submission time (used for threshold routing).
- `description` (TEXT): Reason for the expense.
- `status` (TEXT): Current approval status (`pending_manager`, `pending_finance`, `pending_director`, `approved`, `rejected`).
- `ai_audit_status` (TEXT): AI compliance status (`PASSED` or `FLAGGED`).
- `ai_audit_reason` (TEXT): Explanation produced by Gemini AI.
- `created_at` (DATETIME): Submission timestamp.

### `audit_logs`
- `id` (INTEGER, PK): Unique identifier.
- `claim_id` (INTEGER, FK to claims): The claim this log pertains to.
- `actor_id` (INTEGER, FK to users): The user performing the action.
- `action` (TEXT): e.g. `'submitted'`, `'approved'`, `'rejected'`, `'resubmitted'`.
- `old_status` (TEXT, NULLABLE): Status before action.
- `new_status` (TEXT): Status after action.
- `comment` (TEXT, NULLABLE): Rejection reason or approval notes.
- `currency` (TEXT): Currency of the evaluated claim.
- `usd_amount` (REAL): The USD amount evaluated during this action.
- `created_at` (DATETIME): Action timestamp.

---

## State Machine Diagram

```mermaid
stateDiagram-v2
    [*] --> pending_manager: Submit Claim + AI Policy Audit
    pending_manager --> approved: Approve (< $500 USD)
    pending_manager --> pending_finance: Approve ($500 – $2000 USD)
    pending_finance --> approved: Approve (<= $2000 USD)
    pending_finance --> pending_director: Approve (> $2000 USD)
    pending_director --> approved: Approve
    
    pending_manager --> rejected: Reject
    pending_finance --> rejected: Reject
    pending_director --> rejected: Reject
    
    rejected --> pending_manager: Resubmit (Resets Workflow)
```

---

## AI Policy Auditor Integration (RAG)
1. **Trigger**: When a claim is submitted via `POST /api/claims`, the backend intercepts the request before database insertion.
2. **Context RAG**: The backend retrieves company rules (Meal limit: $50, No alcohol, Valid business purpose).
3. **Inference**: Invokes `GoogleGenAI` (`gemini-2.5-flash`) with structured JSON instructions.
4. **Persistence**: Stores `ai_audit_status` (`PASSED`/`FLAGGED`) and `ai_audit_reason` directly in SQLite.
5. **UI Highlight**: Approvers see a glowing visual indicator and AI reasoning on their dashboard before approving or rejecting.
