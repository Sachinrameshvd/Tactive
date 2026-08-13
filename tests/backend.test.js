process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'testsecret';

const request = require('supertest');
const { db, initDb } = require('../app/backend/db');

// Mock Google GenAI before requiring server
jest.mock('@google/genai', () => {
  return {
    GoogleGenAI: jest.fn().mockImplementation(() => {
      return {
        models: {
          generateContent: jest.fn().mockResolvedValue({
            text: JSON.stringify({ status: 'PASSED', reason: 'Mocked AI approval' })
          })
        }
      };
    })
  };
}, { virtual: true });

const app = require('../app/backend/server');

let tokens = {};
let users = {};

beforeAll(async () => {
  await initDb();
  
  // Login all roles
  const roles = ['employee1', 'manager1', 'finance1', 'director1', 'employee_manager'];
  for (const username of roles) {
    const res = await request(app).post('/api/login').send({ username, password: 'password123' });
    tokens[username] = res.body.token;
    users[username] = res.body.user;
  }
});

afterAll((done) => {
  db.close(done);
});

describe('Expense Reimbursement System API', () => {
  
  let claim1AppId, claim2AppId, claim3AppId, claimRejId;

  test('1. Submit claims with different amounts', async () => {
    // < 500 (1 approver)
    const res1 = await request(app).post('/api/claims')
      .set('Authorization', `Bearer ${tokens['employee1']}`)
      .send({ amount: 400, description: 'Office supplies' });
    expect(res1.statusCode).toBe(200);
    claim1AppId = res1.body.claim_id;

    // $500 - $2000 (2 approvers)
    const res2 = await request(app).post('/api/claims')
      .set('Authorization', `Bearer ${tokens['employee1']}`)
      .send({ amount: 1500, description: 'Laptop' });
    expect(res2.statusCode).toBe(200);
    claim2AppId = res2.body.claim_id;

    // > $2000 (3 approvers)
    const res3 = await request(app).post('/api/claims')
      .set('Authorization', `Bearer ${tokens['employee1']}`)
      .send({ amount: 3000, description: 'Server rack' });
    expect(res3.statusCode).toBe(200);
    claim3AppId = res3.body.claim_id;

    // Boundary: exactly 500 (2 approvers)
    const res4 = await request(app).post('/api/claims')
      .set('Authorization', `Bearer ${tokens['employee1']}`)
      .send({ amount: 500, description: 'Monitor' });
    expect(res4.statusCode).toBe(200);
    
    // Boundary: exactly 2000 (2 approvers)
    const res5 = await request(app).post('/api/claims')
      .set('Authorization', `Bearer ${tokens['employee1']}`)
      .send({ amount: 2000, description: 'Workstation' });
    expect(res5.statusCode).toBe(200);
  });

  test('2. Self-approval is blocked', async () => {
    // employee_manager submits a claim
    const subRes = await request(app).post('/api/claims')
      .set('Authorization', `Bearer ${tokens['employee_manager']}`)
      .send({ amount: 200, description: 'Mouse' });
    const selfClaimId = subRes.body.claim_id;

    // tries to approve it themselves
    const appRes = await request(app).post(`/api/claims/${selfClaimId}/approve`)
      .set('Authorization', `Bearer ${tokens['employee_manager']}`);
    expect(appRes.statusCode).toBe(403);
    expect(appRes.body.error).toBe('Cannot approve your own claim');
  });

  test('3. Out-of-turn / wrong role approval blocked', async () => {
    // director tries to approve a pending_manager claim (claim1AppId)
    const appRes = await request(app).post(`/api/claims/${claim1AppId}/approve`)
      .set('Authorization', `Bearer ${tokens['director1']}`);
    expect(appRes.statusCode).toBe(403);
    expect(appRes.body.error).toBe('Not your turn to approve or incorrect role');
  });

  test('4. Sequential approval flow (< 500)', async () => {
    const res = await request(app).post(`/api/claims/${claim1AppId}/approve`)
      .set('Authorization', `Bearer ${tokens['manager1']}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.newStatus).toBe('approved'); // 1 step only
  });

  test('5. Sequential approval flow (500 - 2000)', async () => {
    // Manager step
    const res1 = await request(app).post(`/api/claims/${claim2AppId}/approve`)
      .set('Authorization', `Bearer ${tokens['manager1']}`);
    expect(res1.statusCode).toBe(200);
    expect(res1.body.newStatus).toBe('pending_finance');

    // Finance step
    const res2 = await request(app).post(`/api/claims/${claim2AppId}/approve`)
      .set('Authorization', `Bearer ${tokens['finance1']}`);
    expect(res2.statusCode).toBe(200);
    expect(res2.body.newStatus).toBe('approved');
  });

  test('6. Sequential approval flow (> 2000)', async () => {
    // Manager
    let res = await request(app).post(`/api/claims/${claim3AppId}/approve`)
      .set('Authorization', `Bearer ${tokens['manager1']}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.newStatus).toBe('pending_finance');

    // Finance
    res = await request(app).post(`/api/claims/${claim3AppId}/approve`)
      .set('Authorization', `Bearer ${tokens['finance1']}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.newStatus).toBe('pending_director'); // Enforced chain length

    // Director
    res = await request(app).post(`/api/claims/${claim3AppId}/approve`)
      .set('Authorization', `Bearer ${tokens['director1']}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.newStatus).toBe('approved');
  });

  test('7. Rejection and Resubmission reset', async () => {
    // submit
    const sub = await request(app).post('/api/claims')
      .set('Authorization', `Bearer ${tokens['employee1']}`)
      .send({ amount: 1000, description: 'Flight' });
    const rejId = sub.body.claim_id;

    // manager approves -> pending_finance
    await request(app).post(`/api/claims/${rejId}/approve`)
      .set('Authorization', `Bearer ${tokens['manager1']}`);

    // finance rejects
    const rej = await request(app).post(`/api/claims/${rejId}/reject`)
      .set('Authorization', `Bearer ${tokens['finance1']}`)
      .send({ reason: 'Too expensive' });
    expect(rej.statusCode).toBe(200);

    // resubmit
    const resub = await request(app).post('/api/claims')
      .set('Authorization', `Bearer ${tokens['employee1']}`)
      .send({ amount: 800, description: 'Cheaper Flight', claim_id: rejId });
    expect(resub.statusCode).toBe(200);

    // Verify it reset to pending_manager (by trying to approve as manager)
    const mgrApp = await request(app).post(`/api/claims/${rejId}/approve`)
      .set('Authorization', `Bearer ${tokens['manager1']}`);
    expect(mgrApp.statusCode).toBe(200);
    expect(mgrApp.body.newStatus).toBe('pending_finance');
  });

  test('8. Invalid input checks', async () => {
    // Negative amount
    const res1 = await request(app).post('/api/claims')
      .set('Authorization', `Bearer ${tokens['employee1']}`)
      .send({ amount: -100, description: 'Test' });
    expect(res1.statusCode).toBe(400);

    // Missing description
    const res2 = await request(app).post('/api/claims')
      .set('Authorization', `Bearer ${tokens['employee1']}`)
      .send({ amount: 100, description: '' });
    expect(res2.statusCode).toBe(400);
  });

  test('9. Multi-currency thresholds (GBP)', async () => {
    // 400 GBP * 1.3 = 520 USD -> should require 2 approvers (manager -> finance)
    const sub = await request(app).post('/api/claims')
      .set('Authorization', `Bearer ${tokens['employee1']}`)
      .send({ amount: 400, description: 'Train tickets', currency: 'GBP' });
    const claimId = sub.body.claim_id;

    // Manager
    const mgrApp = await request(app).post(`/api/claims/${claimId}/approve`)
      .set('Authorization', `Bearer ${tokens['manager1']}`);
    expect(mgrApp.statusCode).toBe(200);
    expect(mgrApp.body.newStatus).toBe('pending_finance'); // Because 520 USD > 500
    
    // Finance
    const finApp = await request(app).post(`/api/claims/${claimId}/approve`)
      .set('Authorization', `Bearer ${tokens['finance1']}`);
    expect(finApp.statusCode).toBe(200);
    expect(finApp.body.newStatus).toBe('approved'); // Because 520 USD <= 2000
  });

  test('10. Multi-currency thresholds (EUR)', async () => {
    // 1900 EUR * 1.1 = 2090 USD -> should require 3 approvers (manager -> finance -> director)
    const sub = await request(app).post('/api/claims')
      .set('Authorization', `Bearer ${tokens['employee1']}`)
      .send({ amount: 1900, description: 'Conference', currency: 'EUR' });
    const claimId = sub.body.claim_id;

    // Manager
    let appRes = await request(app).post(`/api/claims/${claimId}/approve`)
      .set('Authorization', `Bearer ${tokens['manager1']}`);
    expect(appRes.body.newStatus).toBe('pending_finance');

    // Finance
    appRes = await request(app).post(`/api/claims/${claimId}/approve`)
      .set('Authorization', `Bearer ${tokens['finance1']}`);
    expect(appRes.body.newStatus).toBe('pending_director'); // Because 2090 USD > 2000

    // Director
    appRes = await request(app).post(`/api/claims/${claimId}/approve`)
      .set('Authorization', `Bearer ${tokens['director1']}`);
    expect(appRes.body.newStatus).toBe('approved');
  });
});

