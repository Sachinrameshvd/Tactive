# 5-Minute Video Presentation & Demo Script

**Target Duration:** 5 Minutes (Exact Breakdown: 2 Min Overview + 3 Min Live Demo)  
**Format:** Loom / Screen Recording  

---

## ⏱️ Part 1: Problem, Approach & Solution (0:00 - 2:00)

### [0:00 – 0:45] The Problem
- **Visual:** Presentation Slide 2 (The Problem) or App Login Screen
- **Script:**
  > *"Hi everyone, today I'm presenting the Expense Reimbursement System. In enterprise financial management, manual approval processes create two major bottlenecks: executive fatigue from approving minor $15 coffee receipts, and financial risk when high-value $3,000 expenses bypass proper oversight. Furthermore, human approvers often miss subtle policy violations like alcohol purchases hidden inside general dining claims."*

### [0:45 – 1:30] The Approach & Architecture
- **Visual:** Presentation Slide 3 (Architecture Overview)
- **Script:**
  > *"To solve this, I designed a multi-tier sequential approval state machine backed by a Node.js/Express backend, SQLite, and a React frontend built with Tailwind CSS v4. The system automatically converts multi-currency expenses—like Euros or British Pounds—into USD equivalents at submission time to evaluate routing thresholds: under $500 requires 1 step (Manager), $500 to $2,000 requires 2 steps (Manager and Finance), and over $2,000 requires 3 steps (Manager, Finance, and Director)."*

### [1:30 – 2:00] The Solution & AI Policy Auditor
- **Visual:** Presentation Slide 4 (AI Policy Auditor)
- **Script:**
  > *"To elevate compliance, I integrated an automated AI Policy Auditor powered by Google Gemini AI. When an employee submits a claim, Gemini audits the description against corporate policies in real time, flagging policy violations directly on the manager’s dashboard. Let me show you a live demonstration."*

---

## 💻 Part 2: Live System Demonstration (2:00 - 5:00)

### [2:00 – 2:45] Demo 1: Employee Submission & AI Audit Warning
- **Visual:** Browser (`http://localhost:5174`)
- **Action:**
  1. Log in as `employee1`.
  2. Fill out the **Submit Claim** form:
     - **Currency:** `USD`
     - **Amount:** `150.00`
     - **Description:** `Dinner with client including cocktails and wine`
  3. Click **Submit Claim**.
- **Script:**
  > *"I'm logged in as an employee submitting a $150 dinner claim that includes alcohol. Watch what happens when I switch to the manager account."*

### [2:45 – 3:30] Demo 2: Manager Review & AI Violation Highlight
- **Visual:** Browser (Log out -> Log in as `manager1`)
- **Action:**
  1. Show **Pending Approvals** table.
  2. Point out the glowing **`AI FLAGGED`** red badge.
  3. Hover/read the reasoning: *"Contains prohibited items (alcohol purchase detected)"*.
  4. Click **Reject**, enter reason *"Alcohol prohibited per policy"*, and submit.
- **Script:**
  > *"As Manager 1, I instantly see a glowing red AI FLAGGED warning indicating an alcohol policy breach. I can reject this claim with a single click, sending it back to the employee for revision."*

### [3:30 – 4:15] Demo 3: Multi-Currency Escalation Flow (> $2000 USD)
- **Visual:** Browser (Switch back to `employee1` -> Submit `1900 GBP`)
- **Action:**
  1. Submit claim: `1900 GBP` for `Tech Conference Ticket`. *(1900 GBP * 1.3 = $2470 USD)*.
  2. Log in as `manager1` -> Click **Approve** (Status changes to `PENDING_FINANCE`).
  3. Log in as `finance1` -> Click **Approve** (Status changes to `PENDING_DIRECTOR`).
  4. Log in as `director1` -> Click **Approve** (Status changes to `APPROVED`).
- **Script:**
  > *"Next, I'll submit a 1,900 GBP claim for a conference ticket. Because 1,900 GBP evaluates to $2,470 USD, it crosses the $2,000 threshold. Watch the sequential routing: Manager 1 approves it, escalating it to Finance 1. Finance 1 approves it, escalating it to Director 1. Only after Director 1 approves does the status become fully finalized."*

### [4:15 – 5:00] Demo 4: Unalterable Audit Trail & Conclusion
- **Visual:** Browser (Click **View Trail** on the approved claim)
- **Action:** Expand the Activity Trail timeline to show timestamps, users, actions, and USD evaluation metrics.
- **Script:**
  > *"Finally, expanding the Activity Trail reveals an unalterable history of every actor, timestamp, rejection comment, and currency evaluation. The entire system is backed by a 100% green unit test suite in Jest. Thank you!"*
