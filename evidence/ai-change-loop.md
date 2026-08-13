# AI Change Loop Evidence Log

This log documents the iterative prompt-driven AI change loops executed during development, highlighting initial implementations, deliberate breakages, root-cause diagnostics, and final corrections.

---

## Change Loop 1: Multi-Currency Support & Dynamic USD Thresholds

### Feature Request
> *"Add multi-currency support (USD, EUR, GBP). Convert amounts to USD equivalents using a fixed exchange rate table to route claims through threshold tiers (< $500, $500–$2000, > $2000 USD). Maintain backward compatibility with existing single-currency USD claims."*

### Implementation & Changes
- Updated database schema (`db.js`) to include `currency` (default `'USD'`) and `usd_amount` fields in `claims` and `audit_logs` tables.
- Hardcoded exchange rates (`USD: 1.0`, `EUR: 1.1`, `GBP: 1.3`) in `server.js`.
- Calculated `usd_amount` dynamically during `POST /api/claims` and evaluated routing using `usd_amount`.

### Deliberate Breakage & Failure Analysis
- **Simulated Bug**: Temporarily omitted the fallback default `currency = 'USD'` in parameter destructuring.
- **Resulting Failure**: Existing legacy unit tests sending `{ amount: 400, description: "Test" }` produced `400 Bad Request` because `EXCHANGE_RATES[undefined]` evaluated to `NaN`.
- **Log Snippet**:
  ```
  FAIL tests/backend.test.js
  Expected: 200 Received: 400 (Invalid currency)
  ```

### Correction & Verification
- Restored `currency = 'USD'` default fallback in endpoint handlers.
- Added legacy database fallback: `const evalAmount = claim.usd_amount || claim.amount;`.
- Added test fixtures for `GBP` and `EUR` claims. All 10 tests passed (`evidence/testing/green-run.txt`).

---

## Change Loop 2: AI Policy Auditor Integration (Google Gemini AI)

### Feature Request
> *"Integrate a RAG-based AI compliance agent using Google Gemini AI to audit claims automatically upon submission for policy violations (e.g. alcohol purchases, meal limits > $50)."*

### Implementation & Changes
- Integrated `@google/genai` SDK in `server.js`.
- Injected compliance system prompts instructing Gemini to return structured JSON: `{ status: "PASSED" | "FLAGGED", reason: "..." }`.
- Saved `ai_audit_status` and `ai_audit_reason` in the `claims` table.
- Added Jest mock for `@google/genai` in `tests/backend.test.js` to ensure fast, offline CI/CD test execution without API key dependency.

### Failure Analysis & Correction
- **Initial Issue**: Network timeouts during automated unit test runs when the live Gemini API was invoked without an API key.
- **Correction**: Introduced virtual Jest mock (`jest.mock('@google/genai', ...)`) returning instant structured audit responses during test runs.

---

## Change Loop 3: Top 1% Animated Glassmorphism UI Overhaul

### Feature Request
> *"Redesign the entire application to have a top 1% eye-catching, animated dark glassmorphism aesthetic (Vercel/Linear style)."*

### Implementation & Changes
- Configured Tailwind CSS v4 in `@tailwindcss/vite`.
- Added custom CSS keyframes (`@theme`) in `index.css` for floating orbs, shimmer effects, and slide-up animations.
- Overhauled `Login.tsx` and `Dashboard.tsx` with metallic shimmer headers, glowing badge indicators, and interactive activity timelines.

### Failure Analysis & Correction
- **TypeScript Breakage**: `tsc -b` failed with TS2322 due to missing prop interfaces during component refactoring.
- **Correction**: Restored exact prop types (`{ setAuth: (auth: any) => void }`) and verified build using `npm run build`.
