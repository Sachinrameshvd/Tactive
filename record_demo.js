const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const videoDir = path.join(__dirname, 'docs', 'video');
  if (!fs.existsSync(videoDir)) {
    fs.mkdirSync(videoDir, { recursive: true });
  }

  console.log('🎬 Starting automated browser recording...');
  const browser = await chromium.launch({
    headless: false, // Runs visible chromium browser for recording
    args: ['--window-size=1280,800']
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: {
      dir: videoDir,
      size: { width: 1280, height: 720 }
    }
  });

  const page = await context.newPage();
  const baseUrl = 'http://localhost:5174';

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  try {
    // ----------------------------------------------------
    // STEP 1: Open app & Login as employee1
    // ----------------------------------------------------
    console.log('Step 1: Opening app & logging in as employee1...');
    await page.goto(baseUrl);
    await page.waitForTimeout(2000);

    await page.selectOption('select', 'employee1');
    await page.fill('input[type="password"]', 'password123');
    await page.waitForTimeout(1000);
    await page.click('button:has-text("Sign In")');
    await page.waitForTimeout(3000);

    // ----------------------------------------------------
    // STEP 2: Submit $150 USD claim with alcohol
    // ----------------------------------------------------
    console.log('Step 2: Submitting $150 USD claim with cocktails/wine...');
    await page.selectOption('select', 'USD');
    await page.fill('input[type="number"]', '150');
    await page.fill('input[placeholder*="Software"]', 'Dinner with client including cocktails and wine');
    await page.waitForTimeout(1500);
    await page.click('button[type="submit"]:has-text("Submit Claim")');
    await page.waitForTimeout(3500);

    // ----------------------------------------------------
    // STEP 3: Sign out & Login as manager1
    // ----------------------------------------------------
    console.log('Step 3: Signing out & logging in as manager1...');
    await page.click('button:has-text("Sign out")');
    await page.waitForTimeout(2000);

    await page.selectOption('select', 'manager1');
    await page.fill('input[type="password"]', 'password123');
    await page.waitForTimeout(1000);
    await page.click('button:has-text("Sign In")');
    await page.waitForTimeout(3500);

    // ----------------------------------------------------
    // STEP 4: Inspect AI FLAGGED badge & Reject claim
    // ----------------------------------------------------
    console.log('Step 4: Inspecting AI FLAGGED badge & rejecting claim...');
    await page.hover('text=AI FLAGGED');
    await page.waitForTimeout(2500);

    await page.click('button:has-text("Reject")');
    await page.waitForTimeout(1000);
    await page.fill('input[placeholder*="Reason"]', 'Alcohol is prohibited per policy');
    await page.waitForTimeout(1500);
    await page.click('button:has-text("Confirm Reject")');
    await page.waitForTimeout(3500);

    // ----------------------------------------------------
    // STEP 5: Sign out & Login as employee1 again
    // ----------------------------------------------------
    console.log('Step 5: Signing out & logging back in as employee1...');
    await page.click('button:has-text("Sign out")');
    await page.waitForTimeout(2000);

    await page.selectOption('select', 'employee1');
    await page.fill('input[type="password"]', 'password123');
    await page.waitForTimeout(1000);
    await page.click('button:has-text("Sign In")');
    await page.waitForTimeout(3000);

    // ----------------------------------------------------
    // STEP 6: Submit 1900 GBP Tech Conference claim
    // ----------------------------------------------------
    console.log('Step 6: Submitting 1900 GBP claim for conference ticket...');
    await page.selectOption('select', 'GBP');
    await page.fill('input[type="number"]', '1900');
    await page.fill('input[placeholder*="Software"]', 'International Tech Conference Ticket');
    await page.waitForTimeout(1500);
    await page.click('button[type="submit"]:has-text("Submit Claim")');
    await page.waitForTimeout(3500);

    // ----------------------------------------------------
    // STEP 7: Sign out & Manager 1 Approves
    // ----------------------------------------------------
    console.log('Step 7: Manager 1 approving 1900 GBP claim...');
    await page.click('button:has-text("Sign out")');
    await page.waitForTimeout(1500);

    await page.selectOption('select', 'manager1');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button:has-text("Sign In")');
    await page.waitForTimeout(3000);

    await page.click('button:has-text("Approve")');
    await page.waitForTimeout(3000);

    // ----------------------------------------------------
    // STEP 8: Sign out & Finance 1 Approves
    // ----------------------------------------------------
    console.log('Step 8: Finance 1 approving 1900 GBP claim...');
    await page.click('button:has-text("Sign out")');
    await page.waitForTimeout(1500);

    await page.selectOption('select', 'finance1');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button:has-text("Sign In")');
    await page.waitForTimeout(3000);

    await page.click('button:has-text("Approve")');
    await page.waitForTimeout(3000);

    // ----------------------------------------------------
    // STEP 9: Sign out & Director 1 Approves
    // ----------------------------------------------------
    console.log('Step 9: Director 1 approving 1900 GBP claim...');
    await page.click('button:has-text("Sign out")');
    await page.waitForTimeout(1500);

    await page.selectOption('select', 'director1');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button:has-text("Sign In")');
    await page.waitForTimeout(3000);

    await page.click('button:has-text("Approve")');
    await page.waitForTimeout(3500);

    // ----------------------------------------------------
    // STEP 10: Sign out & Employee 1 Views Activity Trail
    // ----------------------------------------------------
    console.log('Step 10: Employee 1 viewing complete Activity Trail...');
    await page.click('button:has-text("Sign out")');
    await page.waitForTimeout(1500);

    await page.selectOption('select', 'employee1');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button:has-text("Sign In")');
    await page.waitForTimeout(3000);

    // Click View Activity / View Trail on the top claim row
    await page.click('button:has-text("View Activity"), button:has-text("View Trail")');
    await page.waitForTimeout(5000); // Hold timeline view for recording

    console.log('✅ Automated live demo recording completed successfully!');
  } catch (err) {
    console.error('❌ Error during demo recording:', err);
  } finally {
    await context.close();
    await browser.close();
  }
})();
