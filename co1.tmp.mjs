import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage();
await p.goto('https://preview.cynify.io/services/article50-quick-check', { waitUntil:'domcontentloaded', timeout:45000 });
await p.waitForTimeout(5000);
await p.locator('[data-testid="buy-now-quick-check"]').click();
await p.waitForTimeout(12000);
const frames = p.frames().filter(f=>/paddle/i.test(f.url()));
console.log('paddle frames:', frames.length);
for (const f of frames) {
  console.log('\nFRAME', f.url().split('?')[0]);
  try {
    const info = await f.evaluate(() => {
      const inputs = [...document.querySelectorAll('input,select,button')].slice(0,40).map(el => ({
        tag: el.tagName, type: el.getAttribute('type'), name: el.getAttribute('name'),
        id: el.id || null, ph: el.getAttribute('placeholder'), tid: el.getAttribute('data-testid'),
        txt: (el.textContent||'').trim().slice(0,30),
      }));
      return { title: document.title, url: location.href.split('?')[0], count: inputs.length, inputs,
               bodyText: (document.body.innerText||'').slice(0,300).replace(/\n+/g,' | ') };
    });
    console.log('  title:', info.title, '| controls:', info.count);
    console.log('  text:', info.bodyText);
    for (const i of info.inputs) console.log('   ', JSON.stringify(i));
  } catch (e) { console.log('  (cannot evaluate:', e.message.slice(0,80), ')'); }
}
await b.close();
