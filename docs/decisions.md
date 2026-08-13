# Architectural Decisions

## 1. Relational Database with SQLite vs. NoSQL
**Decision:** We chose SQLite (a relational database) over NoSQL (like MongoDB) or in-memory arrays.

**Rationale:**
1. **Schema Strictness & Relations**: An expense reimbursement system is inherently relational. Claims belong to Users, and Audit Logs belong to Claims. A relational structure prevents data anomalies.
2. **ACID Compliance**: Financial routing requires strict transactional guarantees. If an approval modifies the claim status, we need to ensure the audit log is recorded reliably alongside it.
3. **Simplicity for Assignment**: SQLite provides a zero-configuration, file-based SQL experience out of the box, fulfilling the requirement for persistence without requiring external database provisioning (e.g. Postgres or MySQL). It also perfectly natively supports a `:memory:` store for fast, isolated test suites.

## 2. Server-side State Machine vs Client-side Routing
**Decision:** All threshold evaluations (e.g., whether to route to Finance or Director) are strictly computed and enforced on the server-side, with the frontend acting simply as a view layer.

**Rationale:**
1. **Security & Integrity**: Clients cannot be trusted. If the frontend determined the `new_status` and sent it to the backend (`PUT { status: 'approved' }`), a malicious user could bypass the $2,000 threshold check by intercepting the request. By enforcing `amount` and `role` checks on the server via `POST /api/claims/:id/approve`, we guarantee the business logic cannot be tampered with.
2. **Separation of Concerns**: The routing logic frequently changes (e.g., adding multi-currency support in Phase 3). Implementing this on the backend meant that the client-side code required almost zero updates to its approval button logic when the threshold rules changed. 

## 3. Dedicated `usd_amount` Column for Multi-Currency Migration
**Decision:** Rather than converting currencies on the fly or overwriting the original `amount` column, we added a dedicated `usd_amount` column.

**Rationale:**
1. **Auditability & Compliance**: In an expense system, it is crucial to record the *exact* amount and currency the employee requested, as well as the USD equivalent used by the system to determine routing at the time of submission. Overwriting the original amount breaks auditability.
2. **Backward Compatibility**: Existing database records from the single-currency phase did not have a `usd_amount`. By falling back to `claim.usd_amount || claim.amount` in the routing logic, we ensured legacy tests and claims continued functioning without requiring a destructive data migration.
