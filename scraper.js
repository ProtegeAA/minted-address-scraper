const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function scrapeAddresses() {
  console.log('Starting Minted address scraper...');

  const browser = await chromium.launch({
    headless: false,
    slowMo: 100
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 }
  });

  const page = await context.newPage();

  try {
    console.log('Navigating to Minted.com address book...');
    await page.goto('https://www.minted.com/account/address-book');

    console.log('\n===========================================');
    console.log('PLEASE LOG IN NOW');
    console.log('Once logged in and on the address book page,');
    console.log('press ENTER in this terminal to continue...');
    console.log('===========================================\n');

    await waitForEnter();

    console.log('Starting to scrape addresses...');

    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    const addressRows = await page.locator('[data-cy="abk_contactRow"]').all();

    if (addressRows.length === 0) {
      console.log('\nNo address rows found with data-cy="abk_contactRow".');
      console.log('Please inspect the page and update the selectors in the script.');
      console.log('Opening browser console - check the HTML structure...');
      await page.pause();
      return;
    }

    console.log(`Found ${addressRows.length} contact rows`);

    const addresses = [];

    for (let i = 0; i < addressRows.length; i++) {
      try {
        console.log(`\nProcessing contact ${i + 1}/${addressRows.length}...`);

        const row = addressRows[i];

        console.log('  Clicking on name to expand...');

        const clickableText = row.locator('div, span').filter({ hasNotText: /^[\s\^v]*$/ }).first();
        if (await clickableText.count() > 0) {
          await clickableText.click();
        } else {
          await row.click({ position: { x: 250, y: 15 } });
        }

        console.log('  Waiting for modal to appear...');
        await page.waitForTimeout(1500);

        const modal = page.locator('text=Edit Contact').locator('..').locator('..').first();

        if (await modal.count() === 0) {
          console.log('  Modal not found!');
          throw new Error('Modal not found');
        }

        console.log('  Extracting data from input fields...');

        const name = await modal.locator('input').first().inputValue().catch(() => 'Unknown');

        const inputs = await modal.locator('input').all();
        const values = [];

        for (const input of inputs) {
          const value = await input.inputValue().catch(() => '');
          if (value && value.trim()) {
            values.push(value.trim());
          }
        }

        const selectValue = await modal.locator('select').first().inputValue().catch(() => '');
        if (selectValue && selectValue.trim()) {
          values.push(selectValue.trim());
        }

        const addressParts = values.slice(1);
        const fullAddress = addressParts.join(', ');

        if (name && fullAddress) {
          addresses.push({
            name: name,
            address: fullAddress
          });
          console.log(`  Name: ${name}`);
          console.log(`  Address: ${fullAddress}`);
        }

        console.log('  Clicking Cancel to close...');
        const cancelButton = page.locator('button').filter({ hasText: /cancel/i }).first();
        if (await cancelButton.count() > 0) {
          await cancelButton.click();
          await page.waitForTimeout(500);
        }

      } catch (error) {
        console.log(`  Error processing row ${i + 1}: ${error.message}`);
        try {
          const cancelButton = page.locator('button').filter({ hasText: /cancel/i }).first();
          if (await cancelButton.count() > 0) {
            await cancelButton.click();
            await page.waitForTimeout(300);
          }
        } catch (e) {
        }
      }
    }

    if (addresses.length === 0) {
      console.log('\n⚠️  No addresses were extracted.');
      console.log('The page structure might be different. Pausing browser for manual inspection...');
      await page.pause();
    }

    const csvContent = convertToCSV(addresses);
    const outputPath = path.join(__dirname, 'addresses.csv');
    fs.writeFileSync(outputPath, csvContent);

    console.log(`\n✓ Successfully saved ${addresses.length} addresses to ${outputPath}`);

  } catch (error) {
    console.error('Error during scraping:', error);
  } finally {
    console.log('\nClosing browser...');
    await browser.close();
  }
}

function convertToCSV(addresses) {
  const headers = ['Name', 'Address'];
  const rows = addresses.map(addr => {
    const name = escapeCSV(addr.name);
    const address = escapeCSV(addr.address);
    return `${name},${address}`;
  });

  return [headers.join(','), ...rows].join('\n');
}

function escapeCSV(value) {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function waitForEnter() {
  return new Promise((resolve) => {
    process.stdin.once('data', () => {
      resolve();
    });
  });
}

scrapeAddresses();
