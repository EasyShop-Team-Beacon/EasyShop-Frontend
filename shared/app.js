/* EasyShop shared client: API (mock or live) + render helpers. Classic script: works from file:// too. */
(function () {
'use strict';
const USE_MOCK = true, BASE = '/api/v1', FORBIDDEN = ['cost_price_ngn', 'floor_price_ngn', 'max_counter_offers'];
const find = (o, p = '') => { if (o && typeof o === 'object') for (const k of Object.keys(o)) { if (FORBIDDEN.includes(k)) return p + k; const f = find(o[k], p + k + '.'); if (f) return f; } return null; };
/** No-Cost-Price Rule. Called on every API response and every public render. Logs the field name only. */
const assertPublic = d => { const h = find(d); if (h) { console.error('[EasyShop] Private field blocked in public view: ' + h.split('.').pop()); throw new Error('PRIVATE_DATA_DETECTED'); } return d; };

const SELLER = { slug: 'merisa-fashion-hub', name: "Merisa's Fashion Hub", rating: 4.8, reviews: '120+', whatsapp: '2348000000000', tagline: 'Trendy bags, shoes and accessories at great prices.' };
const P = [
 ['p1','Classic Handbag',18000,'bags',9,'bag','#2c2c2c','#0d0d0d','#e2ebe5'],['p2','White Sneakers',25000,'shoe',6,'sneaker','#ffffff','#e3e7e3','#e4ecfa'],
 ['p3','Designer Heels',30000,'shoe',2,'heel','#2b2b2b','#0e0e0e','#fbe8e1'],['p4','Brown Handbag',22000,'bags',5,'bag','#b8693b','#79401e','#f7ecda'],
 ['p5','Slide Sandals',15000,'shoe',7,'slide','#2c2c2c','#141414','#eee8f7'],['p6','Mini Handbag',16000,'bags',4,'mini','#e68aa6','#b8567a','#fce5ed']
].map(([id,name,price_ngn,category,stock,t,c,c2,tint]) => ({ id, name, price_ngn, category, stock, image_url: null, art: { t, c, c2 }, tint, rating: 4.8, description: 'Carefully made and ready to ship. Quality you can see and feel, from a verified seller with nationwide delivery.' }));
const wait = ms => new Promise(r => setTimeout(r, ms));
const store = { get: k => { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} } };
async function http(method, path, body, headers = {}) {
  const r = await fetch(BASE + path, { method, headers: { 'Content-Type': 'application/json', ...headers }, body: body && JSON.stringify(body) });
  const j = await r.json(); if (!j.success) throw Object.assign(new Error(j.error?.message || 'Request failed'), { code: j.error?.code }); return j.data;
}
const api = {
  async catalog(slug) { if (!USE_MOCK) return assertPublic(await http('GET', `/catalog/${slug}/products`)); await wait(350); return assertPublic({ seller: SELLER, products: P }); },
  async product(slug, id) { if (!USE_MOCK) return assertPublic(await http('GET', `/catalog/${slug}/products/${id}`)); await wait(250); const p = P.find(x => x.id === id); if (!p) throw Object.assign(new Error('We could not find that product.'), { code: 'NOT_FOUND' }); return assertPublic({ seller: SELLER, product: p }); },
  async createOrder(b, key) { // the server recomputes price; the client never sends one
    if (!USE_MOCK) return assertPublic(await http('POST', '/orders', b, { 'Idempotency-Key': key }));
    const p = P.find(x => x.id === b.product_id), fee = b.delivery === 'express' ? 4000 : 2000, n = store.get('n') || 1043;
    const o = { id: 'ES' + String(n).padStart(6, '0'), product: p, quantity: b.quantity, delivery_fee_ngn: fee, total_ngn: p.price_ngn * b.quantity + fee, delivery_code: String(1000 + Math.floor(Math.random() * 9000)), status: 'awaiting_payment' };
    store.set('n', n + 1); store.set('o:' + o.id, o); return assertPublic(o); },
  async pay(id, method) { // add ?fail to the URL to preview the declined state
    if (!USE_MOCK) return http('POST', '/payments/initiate', { order_id: id, method });
    await wait(2400); if (new URLSearchParams(location.search).has('fail')) throw Object.assign(new Error('Your bank did not approve this transaction.'), { code: 'PAYMENT_FAILED' });
    const o = store.get('o:' + id); o.status = 'paid'; store.set('o:' + id, o); return { status: 'paid' }; },
  async order(id) { if (!USE_MOCK) return assertPublic(await http('GET', `/orders/${id}`)); await wait(250); const o = store.get('o:' + id); if (!o) throw Object.assign(new Error('We could not find that order.'), { code: 'NOT_FOUND' }); return assertPublic(o); },
  sellerSlug: () => SELLER.slug
};

const $ = (s, r = document) => r.querySelector(s);
const ngn = n => '\u20A6' + Number(n).toLocaleString('en-NG');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const qs = k => new URLSearchParams(location.search).get(k);
const IC = { back:'<path d="M15 5l-7 7 7 7"/>', chat:'<path d="M4 20l1.4-4.2A8.5 8.5 0 1 1 8 18.8z"/><path d="M9 9.5c.5 2.5 2.5 4.5 5.5 5.5l1.2-1.4-2-1-1 .8c-1-.5-1.8-1.3-2.3-2.3l.8-1-1-2z"/>',
 lock:'<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', ok:'<circle cx="12" cy="12" r="9.5"/><path d="M7.5 12.5l3 3 6-7"/>', x:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9l6 6M15 9l-6 6"/>',
 truck:'<path d="M2.5 6.5h11v10h-11zM13.5 10h4l3 3v3.5h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>', bag:'<path d="M5.5 8h13l1 12.5h-15zM9 8a3 3 0 0 1 6 0"/>',
 heart:'<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>', search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
 shield:'<path d="M12 3l7.5 3v5.5c0 4.5-3.2 7.8-7.5 9.5-4.3-1.7-7.5-5-7.5-9.5V6z"/><path d="M8.8 12l2.2 2.2 4.2-4.6"/>', star:'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z"/>',
 card:'<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19M6.5 15h4"/>', bank:'<path d="M3 9.5L12 4l9 5.5M5 10v7M9.5 10v7M14.5 10v7M19 10v7M3 20h18"/>', phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
 pin:'<path d="M12 21s-6.5-5.7-6.5-11a6.5 6.5 0 0 1 13 0c0 5.3-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>', user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20c.8-4 4-6 7.5-6s6.7 2 7.5 6"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.5 9.5a2.6 2.6 0 1 1 3.6 2.4c-.8.4-1.1.9-1.1 1.8M12 16.8v.1"/>', check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>', plus:'<path d="M12 5v14M5 12h14"/>', minus:'<path d="M5 12h14"/>' };
const icon = (n, s = 24, w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const star = s => `<span style="color:var(--gold600);display:inline-flex;align-items:center;gap:4px;font-weight:700"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${IC.star}</svg>${s}</span>`;

/* Illustrated mock products (inline SVG, about 600 bytes each). Replace with image_url from Cloudinary when live. */
const art = (a, id) => { const { t, c, c2 } = a, f = `url(#g${id})`, G = '#f2b134';
  const S = {
  bag: `<path d="M70 88C70 36 130 36 130 88" fill="none" stroke="${c2}" stroke-width="9" stroke-linecap="round"/><path d="M42 86h116l12 80q1 8-8 8H38q-9 0-8-8z" fill="${f}"/><path d="M60 112l60 60M92 98l66 66M50 150l24 24" stroke="#fff" stroke-opacity=".1" stroke-width="3"/><path d="M42 86h116l2 16H40z" fill="#fff" opacity=".1"/><rect x="85" y="94" width="30" height="22" rx="6" fill="${G}"/><rect x="92" y="101" width="16" height="8" rx="3" fill="${c2}"/>`,
  mini: `<path d="M56 80C60 20 140 20 144 80" fill="none" stroke="${G}" stroke-width="4" stroke-dasharray="1 7" stroke-linecap="round"/><rect x="46" y="80" width="108" height="82" rx="18" fill="${f}"/><path d="M46 98Q46 80 64 80H136Q154 80 154 98Q154 128 100 132Q46 128 46 98Z" fill="#fff" opacity=".16"/><circle cx="100" cy="116" r="9" fill="${G}"/>`,
  sneaker: `<path d="M30 140C30 114 46 106 64 104L86 90C98 102 114 106 130 106C162 106 178 122 178 140Z" fill="${c}" stroke="#d3d9d3" stroke-width="2"/><path d="M26 140H182V148Q182 158 170 158H38Q26 158 26 148Z" fill="${c2}"/><path d="M62 108C72 126 92 138 130 136" fill="none" stroke="${G}" stroke-width="6" stroke-linecap="round"/><path d="M92 98l24 14M104 96l24 14" stroke="#c9d0c9" stroke-width="3" stroke-linecap="round"/>`,
  heel: `<path d="M42 120H66L62 154H45Z" fill="${c2}"/><path d="M40 92C56 88 70 94 82 106C106 128 156 116 184 138C188 146 182 150 172 150H112C92 150 80 138 70 122L66 118H42Z" fill="${f}"/><path d="M86 108C108 126 150 118 176 135C150 128 112 136 86 108Z" fill="#e6b595"/><path d="M46 96C62 62 100 66 108 112" fill="none" stroke="${c2}" stroke-width="4.5" stroke-linecap="round"/><rect x="62" y="66" width="12" height="10" rx="3" fill="${G}" transform="rotate(-18 68 71)"/>`,
  slide: `<path d="M22 142Q22 130 36 130H172Q188 130 188 142Q188 154 172 154H36Q22 154 22 142Z" fill="${c2}"/><path d="M58 130C64 82 112 76 150 84C166 90 170 110 168 130Z" fill="${f}"/><rect x="96" y="92" width="34" height="22" rx="6" fill="${G}"/><rect x="104" y="99" width="18" height="8" rx="3" fill="${c}"/>` };
  return `<svg viewBox="0 0 200 200" role="img" aria-hidden="true"><defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><ellipse cx="100" cy="174" rx="66" ry="7" fill="#0b3d26" opacity=".13"/>${S[t]}</svg>`; };
const thumb = (p, cls = '') => `<div class="art ${cls}" style="--t:${esc(p.tint)}">${p.image_url ? `<img src="${esc(p.image_url)}" alt="${esc(p.name)}" loading="lazy" width="480" height="480">` : art(p.art, p.id)}</div>`;

const header = (title, back) => back
  ? `<header class="top in"><a class="ib" href="${back}" aria-label="Back">${icon('back')}</a><h1>${esc(title)}</h1><span class="ib" style="visibility:hidden"></span></header>`
  : `<header class="top"><a href="../catalog/catalog.html" aria-label="EasyShop home"><img class="logo" src="../shared/assets/logo.png" alt="EasyShop. Shop small. Shop easy." width="166" height="40"></a><div class="sp"></div><a class="ib" href="https://wa.me/${SELLER.whatsapp}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${icon('chat')}</a></header>`;
/** Guarded public render: aborts (and logs) if private pricing data is present. */
const render = (root, data, view) => { try { assertPublic(data); } catch { root.innerHTML = '<main><p>This page could not be displayed.</p></main>'; return false; } root.innerHTML = view(data); return true; };
const fail = (root, e) => { root.innerHTML = `${header('EasyShop')}<main class="wrap"><div class="card" style="text-align:center;padding:40px 24px"><div style="color:var(--mut);display:grid;place-items:center;margin-bottom:12px">${icon('help', 48, 1.6)}</div><h2>Something went wrong</h2><p class="mut" style="margin:8px 0 24px">${esc(e.message)}</p><a class="btn" href="../catalog/catalog.html">Back to the shop</a></div></main>`; };
window.ES = { api, assertPublic, $, ngn, esc, qs, icon, star, art, thumb, header, render, fail };
})();
