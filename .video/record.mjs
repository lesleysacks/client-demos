// Scripted walkthrough of the live GOAT Records demo, recorded as video.
import { chromium } from 'playwright';
const URL = 'https://client-demos-silk.vercel.app/goat-records/';
const W = 1280, H = 720;
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: 'out/raw', size: { width: W, height: H } }, locale: 'en-ZA', timezoneId: 'Africa/Johannesburg' });
await ctx.addInitScript(() => {
  addEventListener('DOMContentLoaded', () => {
    const st = document.createElement('style');
    st.textContent = `#__cur{position:fixed;z-index:2147483647;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(255,255,255,.9);border:2px solid #E3170A;box-shadow:0 0 14px rgba(227,23,10,.7);pointer-events:none;transition:transform .15s}
      #__cur.down{transform:scale(.7)}
      #__cap{position:fixed;z-index:2147483646;left:50%;bottom:26px;transform:translateX(-50%);background:rgba(7,7,8,.88);color:#F2EDE4;border:1px solid #E3170A;padding:12px 22px;font:600 18px/1.2 Barlow,Arial,sans-serif;letter-spacing:.03em;pointer-events:none;opacity:0;transition:opacity .4s;white-space:nowrap}
      #__cap.on{opacity:1} #__cap b{color:#E3170A;margin-right:10px}`;
    document.head.appendChild(st);
    const c = document.createElement('div'); c.id = '__cur'; c.style.left = '640px'; c.style.top = '360px'; document.body.appendChild(c);
    const cap = document.createElement('div'); cap.id = '__cap'; document.body.appendChild(cap);
    addEventListener('mousemove', e => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
    addEventListener('mousedown', () => c.classList.add('down'), true);
    addEventListener('mouseup', () => c.classList.remove('down'), true);
    window.__caption = (n, t) => { cap.innerHTML = n ? `<b>${n}</b>${t}` : t; cap.classList.add('on'); };
    window.__hideCaption = () => cap.classList.remove('on');
  });
});
const page = await ctx.newPage();
const wait = ms => page.waitForTimeout(ms);
const cap = (n, t) => page.evaluate(([n, t]) => window.__caption && window.__caption(n, t), [n, t]);
let mx = 640, my = 360;
async function moveTo(x, y, steps = 25) { await page.mouse.move(x, y, { steps }); mx = x; my = y; }
async function clickEl(loc, pause = 350) {
  await loc.scrollIntoViewIfNeeded().catch(() => {});
  const b = await loc.boundingBox(); if (!b) { console.log('no box'); return; }
  await moveTo(b.x + b.width / 2, b.y + b.height / 2); await wait(pause);
  await page.mouse.down(); await page.mouse.up(); await wait(250);
}
async function scrollToSel(sel, offset = 70) {
  await page.evaluate(([s, o]) => { const el = document.querySelector(s); if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - o, behavior: 'smooth' }); }, [sel, offset]);
  await wait(1400);
}
const step = async (name, fn) => { try { await fn(); console.log('ok', name); } catch (e) { console.log('FAIL', name, e.message.split('\n')[0]); } };

await page.goto(URL, { waitUntil: 'domcontentloaded' });
await wait(2600); // ON AIR intro
await step('hero', async () => {
  await cap('', 'GOAT Records — new website walkthrough'); await wait(2200);
  await cap('01', 'Glitch headings + studio lighting that follows your cursor');
  await moveTo(300, 250); await moveTo(900, 450, 40); await moveTo(400, 330, 40);
  const t = page.locator('.hero-title'); const b = await t.boundingBox(); if (b) await moveTo(b.x + b.width / 3, b.y + b.height / 2, 30);
  await wait(1800);
});
await step('mic', async () => {
  await cap('02', 'Mic button switches the studio lights on and off');
  await clickEl(page.locator('button.mic')); await wait(2200);
  await clickEl(page.locator('button.mic')); await wait(1800);
});
await step('founder', async () => { await cap('03', 'Founder & Manager: Justin Yak Energy'); await scrollToSel('#founder'); await moveTo(700, 420, 30); await wait(2600); });
await step('about', async () => { await cap('04', 'Label story and stats'); await scrollToSel('#about'); await wait(2600); });
await step('artists', async () => {
  await cap('05', 'The roster: tap an artist for their bio and videos');
  await scrollToSel('#artists'); await wait(600);
  const cards = page.locator('.artist'); for (let i = 0; i < 3; i++) { const b = await cards.nth(i).boundingBox(); if (b) { await moveTo(b.x + b.width / 2, b.y + b.height / 2, 18); await wait(450); } }
  await clickEl(page.locator('.artist .open').first()); await wait(3200);
  await page.keyboard.press('Escape'); await wait(800);
});
await step('videos', async () => {
  await cap('06', '26 music videos, sorted by YouTube views');
  await scrollToSel('#videos'); await wait(800);
  const pb = await page.locator('#videos .poster').boundingBox(); if (pb) await moveTo(pb.x + pb.width / 2, pb.y + pb.height / 2, 30);
  await wait(1800);
  await page.locator('#videos .playlist').evaluate(el => el.scrollTo({ top: 600, behavior: 'smooth' })); await wait(1600);
  await page.locator('#videos .playlist').evaluate(el => el.scrollTo({ top: 0, behavior: 'smooth' })); await wait(1000);
  await cap('06', 'Filter by artist: each video plays right on the site');
  await clickEl(page.locator('#videos .chip', { hasText: 'KAY_MEDUSA' })); await wait(1800);
  await clickEl(page.locator('#videos .chip', { hasText: 'YOUNG OG CPT' })); await wait(1800);
  await clickEl(page.locator('#videos .chip', { hasText: 'LUDA G' })); await wait(1800);
});
await step('shows', async () => { await cap('07', 'Shows sort themselves into upcoming and past'); await scrollToSel('#shows'); await wait(1200); await moveTo(700, 500, 25); await wait(2000); });
await step('merch', async () => {
  await cap('08', 'Merch: pick a size and build an order list');
  await scrollToSel('#merch'); await wait(600);
  await clickEl(page.locator('#merch .item').first().locator('.sizes button', { hasText: /^M$/ }));
  await clickEl(page.locator('#merch .item').first().locator('.btn')); await wait(900);
  await clickEl(page.locator('.fab')); await wait(2600);
  await page.keyboard.press('Escape'); await wait(700);
});
await step('gallery', async () => {
  await cap('09', 'Gallery with a swipe-through photo viewer');
  await scrollToSel('#gallery'); await wait(700);
  await clickEl(page.locator('#gallery figure button').nth(1)); await wait(1500);
  await page.keyboard.press('ArrowRight'); await wait(1300);
  await page.keyboard.press('ArrowRight'); await wait(1300);
  await page.keyboard.press('Escape'); await wait(700);
});
await step('booking', async () => {
  await cap('10', 'Bookings: 3 quick steps, sent straight to WhatsApp');
  await scrollToSel('#bookings'); await wait(700);
  await clickEl(page.locator('.type-grid button', { hasText: 'Festival' }));
  await page.selectOption('#b-artist', 'LUDA G'); await wait(700);
  await clickEl(page.locator('.form-actions .btn').last()); await wait(800);
  await page.fill('#b-date', '2027-02-14'); await wait(400);
  await clickEl(page.locator('#b-venue')); await page.keyboard.type('Paarl Showgrounds', { delay: 60 }); await wait(400);
  await clickEl(page.locator('.form-actions .btn').last()); await wait(800);
  await clickEl(page.locator('#b-name')); await page.keyboard.type('Sample Promoter', { delay: 50 });
  await clickEl(page.locator('#b-email')); await page.keyboard.type('promoter@example.com', { delay: 40 });
  await moveTo(800, 600, 20); await wait(2600);
});
await step('contact', async () => {
  await cap('11', 'Contact details and socials'); await scrollToSel('#contact'); await wait(2400);
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })); await wait(1600);
  await cap('', 'GOAT Records — built by InterSacks Digital, Paarl'); await wait(3000);
});
await page.close(); await ctx.close(); await browser.close();
console.log('done');
