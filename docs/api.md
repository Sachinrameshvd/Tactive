# API Documentation

## Authentication
All protected endpoints require a Bearer token in the `Authorization` header.

`Authorization: Bearer <jwt_token>`

---

## Endpoints

### 1. `POST /api/login`
Authenticates a user and issues a JWT.

**Request Body:**
```json
{
  "username": "employee1",
  "password": "password123"
}
```

**Response (200 OK):**
```json
{
  "token": "eyJhbG...",
  "user": {
    "id": 1,
    "username": "employee1",
    "role": "Employee"
  }
}
```

---

### 2. `POST /api/claims`
Submits a new claim or resubmits a previously rejected claim. Triggers the Google Gemini AI Policy Auditor upon submission.

**Request Body:**
```json
{
  "amount": 400.00,
  "currency": "GBP",
  "description": "Dinner with client (includes wine)",
  "claim_id": 12 // Optional: Only provide when resubmitting a rejected claim
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "claim_id": 15,
  "ai_audit": {
    "status": "FLAGGED",
    "reason": "Contains alcohol purchase which violates company policy"
  }
}
```

---

### 3. `GET /api/my-claims`
Retrieves a list of claims submitted by the authenticated user, including AI audit badges and USD equivalent amounts.

**Response (200 OK):**
```json
[
  {
    "id": 15,
    "submitter_id": 1,
    "amount": 400.00,
    "currency": "GBP",
    "usd_amount": 520.00,
    "description": "Dinner with client (includes wine)",
    "status": "pending_manager",
    "ai_audit_status": "FLAGGED",
    "ai_audit_reason": "Contains alcohol purchase which violates company policy",
    "created_at": "2026-08-12T15:00:00Z"
  }
]
```

---

### 4. `GET /api/pending-approvals`
Retrieves claims awaiting approval by the authenticated user's role. Excludes claims submitted by the user themselves.

**Response (200 OK):**
```json
[
  {
    "id": 15,
    "submitter_id": 1,
    "submitter_name": "employee1",
    "amount": 400.00,
    "currency": "GBP",
    "usd_amount": 520.00,
    "description": "Dinner with client (includes wine)",
    "status": "pending_manager",
    "ai_audit_status": "FLAGGED",
    "ai_audit_reason": "Contains alcohol purchase which violates company policy",
    "created_at": "2026-08-12T15:00:00Z"
  }
]
```

---

### 5. `POST /api/claims/:id/approve`
Approves a claim. Evaluates the `usd_amount` threshold and conditionally routes it to the next tier or marks it as `approved`.

**URL Parameters:**
- `id`: Claim ID

**Response (200 OK):**
```json
{
  "success": true,
  "newStatus": "pending_finance"
}
```

---

### 6. `POST /api/claims/:id/reject`
Rejects a claim, sending it back to the submitter for revision.

**URL Parameters:**
- `id`: Claim ID

**Request Body:**
```json
{
  "reason": "Alcohol is prohibited under policy"
}
```

**Response (200 OK):**
```json
{
  "success": true
}
```

---

### 7. `GET /api/claims/:id/audit`
Retrieves the audit trail (history of actions) for a specific claim.

**URL Parameters:**
- `id`: Claim ID

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "claim_id": 15,
    "username": "employee1",
    "role": "Employee",
    "action": "submitted",
    "old_status": null,
    "new_status": "pending_manager",
    "comment": "Initial submission",
    "currency": "GBP",
    "usd_amount": 520.00,
    "created_at": "2026-08-12T15:00:00Z"
  }
]
```
