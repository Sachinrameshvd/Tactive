---
marp: true
theme: default
class: text-center
---

# Multi-Approver Expense Reimbursement System
## Powered by AI Policy Auditor & Agentic Workflows
**Candidate Assessment Submission**

---

# 🎯 The Problem

### Financial Bottlenecks vs. Corporate Compliance
- **Executive Bottlenecks**: Requiring a Director to review a $15 coffee receipt wastes valuable executive time.
- **Risk Exposure**: Failing to escalate a $3,000 flight to upper management creates severe compliance risks.
- **Compliance Gaps**: Human approvers often miss subtle policy violations (e.g. alcohol purchases disguised in meal descriptions).
- **The Solution**: A sequential state machine with dynamic USD threshold routing + real-time **Google Gemini RAG Policy Auditing**.

---

# 🏗️ Architecture Overview

```mermaid
graph TD
    Client[React + Tailwind v4 UI] -->|REST API| Server[Node.js / Express Backend]
    Server -->|sqlite3| DB[(SQLite Database)]
    Server -->|@google/genai| Gemini[Google Gemini AI Auditor]
    Server --> Auth[JWT Authentication]
    Server --> State[Sequential Threshold Router]
```

- **Frontend**: React + Vite + Tailwind CSS v4 (Animated Glassmorphism UI)
- **Backend**: Node.js + Express (Server-side threshold & state machine validation)
- **AI Integration**: Google Gemini 2.5 Flash for RAG compliance auditing
- **Database**: SQLite with dynamic schema migrations

---

# 🤖 AI Policy Auditor (Key Differentiator)

- **RAG-based Compliance Check**: Automatically audits claim descriptions against company policies upon submission.
- **Real-Time Warning Badges**: Displays glowing **`AI FLAGGED`** badges and AI reasoning directly on the manager's dashboard.
- **Example Violation Caught**:
  > *"Dinner and cocktails with team"* → Flagged: *"Contains prohibited items (alcohol purchase detected)"*.

---

# 💱 Multi-Currency & The AI Change Loop

- **Multi-Currency Routing**: Supports USD, EUR (1.1x), and GBP (1.3x), converting to USD equivalents for threshold calculation.
- **The Breakage Experiment**:
  - Temporarily removed default fallback logic to test legacy schema compatibility.
  - Test suite failed with `400 Bad Request`, exposing backward compatibility risks.
- **The Fix**:
  - Implemented `claim.usd_amount || claim.amount` fallback for pre-existing claims.
  - Verified with 10/10 passing tests in Jest.

---

# 🌟 Key Deliverables Summary

1. **Source Code & App**: Full-stack application with animated glassmorphic UI.
2. **Test Suite**: 10 automated unit tests + captured Red & Green run logs.
3. **Evidence Log**: Detailed AI prompt change loop & breakage analysis.
4. **Docs & User Guide**: Full API spec, Architecture diagrams, & User Guide.
5. **Presentation & Script**: 5-minute video demo script & slides.

---

# Thank You!
**ExpenseOS Approval Gateway**
*Ready for Deployment & Evaluation*
