# Expense Reimbursement System — User Guide

This user guide provides step-by-step instructions for testing the Expense Reimbursement System across all roles.

---

## 🛠 Setup & Launch

1. **Backend Server**:
   ```bash
   cd app/backend
   npm install
   node server.js
   ```
   *Expected output: `Server running on port 3001`*

2. **Frontend App**:
   ```bash
   cd app/frontend
   npm install
   npm run dev
   ```
   *Open the URL shown in terminal (e.g. `http://localhost:5174`)*

---

## 👤 User Accounts & Roles

All accounts use the password: `password123`.

| Username | Role | Primary Function |
| :--- | :--- | :--- |
| `employee1` | Employee | Submits expense claims |
| `manager1` | Manager | Approves claims `< $500 USD` (1st tier) |
| `finance1` | Finance | Approves claims `$500 - $2000 USD` (2nd tier) |
| `director1` | Director | Approves claims `> $2000 USD` (3rd tier) |
| `employee_manager` | Manager | Used to verify self-approval blocking |

---

## 📋 Step-by-Step Test Scenarios

### Scenario 1: Submitting an Expense Claim (Employee Flow)
1. On the login page, select `employee1 (Employee)`.
2. Enter password `password123` and click **Enter System**.
3. Under **Submit Claim**:
   - Select **Currency**: `USD`.
   - Enter **Amount**: `450.00`.
   - Enter **Description**: `Team lunch and software subscription`.
   - Click **Submit Claim**.
4. The claim will appear under **Claims History** with status `PENDING_MANAGER`.

---

### Scenario 2: Testing the AI Policy Auditor
1. Log in as `employee1`.
2. Submit a claim designed to violate policy:
   - **Amount**: `150.00`
   - **Currency**: `USD`
   - **Description**: `Dinner with team including cocktails and alcoholic drinks`
3. Click **Submit Claim**.
4. Log out and log in as `manager1`.
5. Under **Pending Approvals**, locate the claim.
6. Observe the **Audit Status**:
   - A red glowing **`AI FLAGGED`** badge is displayed.
   - The AI explanation states: `"Contains prohibited items (alcohol purchase detected)"`.

---

### Scenario 3: Manager Approval (< $500 USD)
1. Log in as `manager1`.
2. Locate the $450.00 claim from `employee1` under **Pending Approvals**.
3. Click **Approve**.
4. The claim status updates directly to `APPROVED` (since $450 < $500 requires only 1 approval tier).

---

### Scenario 4: Multi-Tier Approval (> $2000 USD)
1. Log in as `employee1`.
2. Submit a claim:
   - **Currency**: `GBP`
   - **Amount**: `1900.00` *(Converts to $2470 USD)*
   - **Description**: `International Tech Conference Ticket`
3. Log in as `manager1`:
   - Click **Approve** on the claim.
   - The status updates to `PENDING_FINANCE` (not finalized yet!).
4. Log in as `finance1`:
   - Click **Approve**.
   - The status updates to `PENDING_DIRECTOR`.
5. Log in as `director1`:
   - Click **Approve**.
   - The status updates to `APPROVED` (Final step completed).

---

### Scenario 5: Rejection & Resubmission Reset
1. Log in as `employee1` and submit a claim for $800 USD (`Equipment`).
2. Log in as `manager1` and click **Approve** (updates status to `PENDING_FINANCE`).
3. Log in as `finance1` and click **Reject**, entering reason: `"Receipt missing itemization"`.
4. Log back in as `employee1`:
   - Locate the claim in **Claims History** (marked `REJECTED`).
   - Click **Resubmit**.
   - Update the description to `"Itemized Equipment Receipt attached"` and submit.
5. Log in as `manager1`:
   - Observe that the claim has reset back to `PENDING_MANAGER` for re-evaluation.

---

### Scenario 6: Self-Approval Prevention
1. Log in as `employee_manager`.
2. Submit a claim for $100 USD.
3. Observe that under **Pending Approvals**, the user's own claim does not appear (or attempting to approve returns `403 Forbidden`).

---

## 🔍 Viewing Audit Logs
1. Any user can view the full history of their claims.
2. In **Claims History**, click **View Trail** on any claim row.
3. The activity log opens, displaying timestamps, actor names, roles, exact actions taken, and USD conversion values evaluated.
