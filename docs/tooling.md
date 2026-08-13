# Tooling Disclosure

## Prompts Used
The project was entirely driven by a master prompt simulating a hiring assessment for a Multi-approver Expense Reimbursement System. 

Specific requests made to the AI included:
- "Build a complete, working solution and produce every deliverable below. Do not fake or simulate results..."
- "Create a directory structure... Build a minimal React frontend and Node/Express/SQLite backend."
- "Implement Phase 2 Test Automation: Create a Jest/Supertest suite, hit the endpoints, introduce a deliberate bug to show failure (red-run), and fix it."
- "Implement Phase 3 AI Change Loop: Add multi-currency support, run the test suite, simulate a migration bug to capture realistic breakage, fix it, and log the results."
- "Generate documentation, slide decks, and video scripts."

## Failures & Debugging
The AI made a few errors and hit roadblocks that required debugging:
1. **Frontend Proxy Setup**: Initially, the React frontend encountered CORS/Proxy errors because Vite wasn't configured to proxy `/api` requests to the backend port (3001). The AI had to diagnose the network failures and properly configure `vite.config.ts`.
2. **Jest Test Initialization (`UNIQUE constraint failed`)**: During test automation, the backend tests repeatedly hung or failed because `initDb()` was being invoked both by `server.js` and the `beforeAll` test hook simultaneously against an in-memory database, causing race conditions and SQLite constraint errors. The AI diagnosed this and modified `server.js` to strictly separate test initialization from standard server initialization (`if (process.env.NODE_ENV !== 'test')`).
3. **Frontend UI Rendering Bugs**: When introducing the AI Change Loop, the AI updated the JSON payload to send `currency`, but forgot to actually add the `currency` state hook in `Dashboard.tsx`, which broke the UI compilation. The AI caught its own mistake using file search and patched the missing state variable.

## Human-in-the-loop
Because this project was executed using an advanced agentic framework (Google Antigravity), the human-in-the-loop involvement was minimal:
- **Strategic Direction**: The human provided the overarching architectural constraints, business rules, and the multi-phase roadmap.
- **Approvals & State Management**: The human instructed the agent when to proceed from one phase to the next (e.g. "proceed to phase 2"). 
- **Autonomous Execution**: The AI operated autonomously to write code, configure the environment, install packages, run tests, diagnose stdout/stderr errors, edit files via diffs, and self-correct when tests timed out or failed. The human did not write any source code manually.
