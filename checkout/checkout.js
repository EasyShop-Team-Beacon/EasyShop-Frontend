(function () {
const { api, $, ngn, esc, qs, icon, header, thumb, render, fail } = ES;
const root = $('#app'), slug = qs('slug') || api.sellerSlug();
const key = (crypto.randomUUID && crypto.randomUUID()) || String(Date.now());
const bargainSessionId = qs('bargain_session_id') || null;

let d, step = 1, order, errMsg = '';
const f = { buyer_name: '', phone: '', delivery_address: '', landmark: '', method: 'card' };
const qty = Math.max(1, +qs('qty') || 1);

const deliveryFee = () => Number(d?.seller?.default_delivery_fee_ngn ?? 0);
const bar = n => `<div class="steps" aria-label="Step ${n} of 3">${['Review', 'Payment', 'Delivery'].map((l, i) => `<div class="st ${i < n ? 'on' : ''} ${i === n - 1 ? 'cur' : ''}"><i>${i < n - 1 ? icon('check', 16, 3.2) : i + 1}</i>${l}</div>`).join('')}</div>`;
const sum = p => {
  const fee = order ? Number(order.delivery_fee_ngn ?? deliveryFee()) : deliveryFee();
  const total = order ? Number(order.total_ngn) : (p.price_ngn * qty + fee);
  return `<div class="card"><div class="sum">${thumb(p)}<div style="flex:1"><strong>${esc(p.name)}</strong><div class="mut">Quantity ${qty}</div></div><span class="price">${ngn(p.price_ngn * qty)}</span></div>
<div class="lines"><div class="row"><span>Product price</span><span>${ngn(p.price_ngn * qty)}</span></div><div class="row"><span>Delivery fee</span><span>${ngn(fee)}</span></div><div class="row tot"><span>Total</span><span class="price">${ngn(total)}</span></div></div></div>`;
};
const fld = (id, label, ic, ph, type = 'text', ac = 'off') => `<label for="${id}">${label}</label><div class="fld">${icon(ic, 20)}<input id="${id}" type="${type}" placeholder="${ph}" value="${esc(f[id])}" autocomplete="${ac}"></div><div class="err" id="e-${id}" role="alert"></div>`;
const opts = (name, list) => list.map(([k, t, s, ic, r]) => `<label class="opt"><input type="radio" name="${name}" value="${k}" ${f[name] === k ? 'checked' : ''}><span class="ic">${icon(ic, 22)}</span><span class="t"><b>${t}</b><span class="mut">${s}</span></span>${r ? `<span class="price">${r}</span>` : ''}<span class="rd"></span></label>`).join('');

const V = {
  1: p => `${header('Checkout', '../product/product.html?slug=' + encodeURIComponent(slug) + '&id=' + encodeURIComponent(p.id))}<main class="wrap">${bar(1)}${sum(p)}
  <div class="card"><h2>Delivery details</h2><p class="mut">Tell us where to send your order.</p>${fld('buyer_name', 'Full name', 'user', 'Chisom Amaka', 'text', 'name')}${fld('phone', 'WhatsApp number', 'phone', '0803 123 4567', 'tel', 'tel')}<div class="mut" style="margin-top:-12px">We send your delivery code to this number.</div>${fld('delivery_address', 'Delivery address', 'pin', '12 Adebayo Street, Rumuola, Port Harcourt', 'text', 'street-address')}${fld('landmark', 'Landmark (optional)', 'pin', 'Opposite Rumuola Market')}</div>
  <div class="card"><h2>Cancellation &amp; refund policy</h2><p class="mut">Cancel anytime before dispatch for a full refund. Payment is only released to the seller after you confirm delivery with your 4-digit code.</p></div>
  <button class="btn" id="next">Continue to payment</button><p class="note">${icon('lock', 16)}Your information is used only for this order.</p></main>`,
  2: p => {
    const total = order ? Number(order.total_ngn) : (p.price_ngn * qty + deliveryFee());
    return `${header('Payment', '#')}<main class="wrap">${bar(2)}${sum(p)}<div class="card"><h2>Payment method</h2>${opts('method', [['card', 'Card', 'Visa, Mastercard or Verve', 'card'], ['transfer', 'Bank transfer', 'Pay from your bank app', 'bank'], ['ussd', 'USSD', 'Pay with your bank code', 'phone']])}</div>
    <button class="btn" id="pay">${icon('lock', 20)}Pay ${ngn(total)}</button><p class="note">${icon('shield', 16)}Secure payment by Paystack (test mode)</p></main>`;
  },
  3: () => `${header('Payment')}<main class="wrap center"><div class="ring" role="status" aria-label="Processing">${icon('card', 40, 1.8)}</div><h2>Starting secure payment</h2><p class="mut" style="margin:8px 0 24px">Connecting to Paystack. Please do not close this screen.</p>
  <div class="card prot">${icon('shield', 24)}<div><strong>Your payment is protected</strong><div class="mut">If you are debited but confirmation is delayed, your order updates automatically.</div></div></div></main>`,
  4: () => `${header('Payment')}<main class="wrap center"><div class="ring bad">${icon('x', 44, 1.8)}</div><h2>Payment unsuccessful</h2><p class="mut" style="margin-top:8px">${esc(errMsg)} Your order has not been placed.</p>
  <div class="stack"><button class="btn" id="pay">Try again</button><button class="btn alt" id="back2">Choose another method</button></div></main>`
};

const validate = () => {
  const e = {};
  if (f.buyer_name.trim().length < 2) e.buyer_name = 'Please enter your full name.';
  const cleanedPhone = f.phone.replace(/[\s-]/g, '');
  if (!/^(?:0[789][01]\d{8}|(?:\+?234)[789][01]\d{8})$/.test(cleanedPhone)) {
    e.phone = 'Enter a valid Nigerian number, for example 0803 123 4567 or +234 803 123 4567.';
  }
  if (f.delivery_address.trim().length < 8) e.delivery_address = 'Please enter your full delivery address.';
  ['buyer_name', 'phone', 'delivery_address'].forEach(k => {
    $('#e-' + k).textContent = e[k] || '';
    $('#' + k).setAttribute('aria-invalid', !!e[k]);
  });
  const bad = Object.keys(e)[0];
  if (bad) $('#' + bad).focus();
  return !bad;
};

const draw = () => {
  if (!render(root, d, x => V[step](x.product))) return;
  ['buyer_name', 'phone', 'delivery_address', 'landmark'].forEach(k => {
    const el = $('#' + k);
    if (el) el.oninput = () => f[k] = el.value;
  });
  root.querySelectorAll('[name=method]').forEach(r => r.onchange = () => { f[r.name] = r.value; });
  const on = (id, fn) => { const el = $('#' + id); if (el) el.onclick = fn; };
  on('next', () => { if (validate()) { step = 2; draw(); scrollTo(0, 0); } });
  on('back2', () => { step = 2; draw(); });
  const bk = $('.top .ib[href="#"]');
  if (bk) bk.onclick = e => { e.preventDefault(); step = 1; draw(); };
  on('pay', pay);
};

async function pay() {
  step = 3;
  draw();
  try {
    order = order || await api.createOrder({
      product_id: d.product.id,
      quantity: qty,
      buyer_name: f.buyer_name.trim(),
      delivery_address: (f.delivery_address + ' ' + f.landmark).trim(),
      buyer_whatsapp_number: f.phone.replace(/[\s-]/g, ''),
      ...(bargainSessionId ? { bargain_session_id: bargainSessionId } : {})
    }, key);

    const payRes = await api.pay(order, f.method);
    const authUrl = payRes?.authorization_url;
    if (authUrl && !authUrl.startsWith('https://checkout.paystack.com/test/')) {
      location.href = authUrl;
      return;
    }

    const orderRef = order.order_token || order.order_id || order.id;
    const slugParam = slug ? `&slug=${encodeURIComponent(slug)}` : '';
    location.href = `../order/order.html?id=${encodeURIComponent(orderRef)}&new=1${slugParam}`;
  } catch (e) {
    errMsg = e.message || 'Please try again.';
    step = 4;
    draw();
  }
}

api.product(slug, qs('id')).then(x => { d = x; draw(); }).catch(e => fail(root, e));
})();