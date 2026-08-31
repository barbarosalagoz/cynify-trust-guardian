import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage();
const EMAIL = 'paddle-sandbox-e2e@cynify.io';
p.on('console', m => { if (m.type()==='error') console.log('  page-err:', m.text().slice(0,120)); });
await p.goto('https://preview.cynify.io/services/article50-quick-check', { waitUntil:'domcontentloaded', timeout:45000 });
await p.waitForTimeout(5000);
await p.locator('[data-testid="buy-now-quick-check"]').click();
await p.waitForTimeout(12000);

const f = p.frames().find(fr => /sandbox-buy\.paddle\.com\/checkout/.test(fr.url()));
if (!f) { console.log('NO CHECKOUT FRAME'); await b.close(); process.exit(1); }
console.log('checkout:', f.url().split('?')[0]);

async function fill(tid, value, label) {
  const el = f.locator(`[data-testid="${tid}"]`);
  await el.waitFor({ state: 'visible', timeout: 20000 });
  await el.click();
  await el.fill(value);
  console.log(`  filled ${label}`);
}

try {
  await fill('authenticationEmailInput', EMAIL, 'email');
  await fill('cardholderNameInput', 'Cynify Sandbox Test', 'cardholder');
  await fill('cardNumberInput', '4242424242424242', 'card number');
  await fill('expiryDateField', '12/30', 'expiry');
  await fill('cardVerificationValueInput', '123', 'cvv');
  try { await f.locator('[data-testid="countriesSelect"]').selectOption('TR'); console.log('  country TR'); } catch { console.log('  country: not settable/needed'); }
  await p.waitForTimeout(1500);
  const submit = f.locator('[data-testid="cardPaymentFormSubmitButton"]');
  console.log('  submit label:', (await submit.textContent())?.trim());
  await submit.click();
  console.log('  submitted, waiting…');
  await p.waitForTimeout(30000);
} catch (e) {
  console.log('  FILL/SUBMIT ERROR:', e.message.slice(0,200));
}

console.log('\nfinal page url:', p.url());
const bodyText = await p.evaluate(()=> (document.body.innerText||'').slice(0,400).replace(/\n+/g,' | '));
console.log('page text:', bodyText);
const stillFrames = p.frames().filter(fr=>/paddle/i.test(fr.url()));
for (const fr of stillFrames) {
  if (!/checkout/.test(fr.url())) continue;
  try { console.log('checkout frame text:', (await fr.evaluate(()=> (document.body.innerText||'').slice(0,300).replace(/\n+/g,' | ')))); } catch {}
}
await b.close();
