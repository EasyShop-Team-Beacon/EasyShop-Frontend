(function () {
const { api, $, ngn, esc, qs, icon, header, thumb, render, fail } = ES;
const root = $('#app');
const STEPS = [
  ['Order placed', 'Payment received. The seller is preparing your order.'],
  ['Out for delivery', 'Your item is on the way.'],
  ['Delivered', 'Your order has arrived.']
];
const rank = {
  'Pending Payment': -1,
  Paid: 0,
  Dispatched: 1,
  Delivered: 2,
  paid: 0,
  dispatched: 1,
  delivered: 2
};

let pollTimer = null;

const codeSection = o => {
  if (o.status === 'Pending Payment') {
    return `<div class="card"><div class="row"><strong>Awaiting payment confirmation</strong><span class="tag gold">Pending</span></div><p class="mut" style="margin-top:8px">Once Paystack confirms your payment, your 4-digit delivery code will be sent to your WhatsApp.</p><button class="btn alt" id="refresh" style="margin-top:12px">Refresh status</button></div>`;
  }
  if (['Cancelled', 'Expired', 'Disputed'].includes(o.status)) {
    return `<div class="card"><div class="row"><strong>Order ${esc(o.status)}</strong><span class="tag low">${esc(o.status)}</span></div><p class="mut" style="margin-top:8px">${o.status === 'Disputed' ? 'Payout is held while our team reviews this order.' : 'This order is no longer active.'}</p></div>`;
  }
  if (o.status === 'Delivered') {
    return `<div class="card row" style="justify-content:flex-start;gap:16px"><span class="tag" style="padding:12px">${icon('lock', 22)}</span><div><strong>Delivery code verified</strong><div class="mut">The 4-digit code was used to confirm delivery.</div></div></div>`;
  }
  if (o.delivery_code) {
    return `<div class="card dcode"><div class="row"><strong>Your delivery code</strong>${icon('lock', 22)}</div><div class="digits" aria-label="Delivery code ${esc(o.delivery_code)}">${[...esc(o.delivery_code)].map(n => `<span>${n}</span>`).join('')}</div><p>Give this code to the rider only after you have checked the item and you are happy with it.</p></div>`;
  }
  return `<div class="card dcode"><div class="row"><strong>Your delivery code</strong>${icon('lock', 22)}</div><p style="margin-top:12px">Your 4-digit delivery code has been sent to your WhatsApp. Give it to the rider only after you have checked the item and you are happy with it.</p></div>`;
};

const view = o => {
  const r = rank[o.status] ?? -1;
  const done = o.status === 'Delivered' || r === 2;
  const pending = o.status === 'Pending Payment';
  const bad = ['Cancelled', 'Expired', 'Disputed'].includes(o.status);
  const backSlug = o.catalog_slug || qs('slug') || api.sellerSlug();
  const catalogHref = `../catalog/catalog.html?slug=${encodeURIComponent(backSlug)}`;
  const waNum = api.botWhatsapp() || '2348000000000';
  const disputeHref = `https://wa.me/${encodeURIComponent(waNum)}?text=${encodeURIComponent(`Problem with order ${o.display_id || o.id}`)}`;

  const headline = done
    ? 'Delivery confirmed'
    : bad
      ? `Order ${o.status.toLowerCase()}`
      : pending
        ? 'Waiting for payment'
        : qs('new') ? 'Payment successful' : 'Order status';

  const statusTag = done
    ? `<span class="tag">${icon('check', 14, 3)}Delivered</span>`
    : bad
      ? `<span class="tag low">${esc(o.status)}</span>`
      : pending
        ? `<span class="tag gold">Pending Payment</span>`
        : `<span class="tag">${icon('check', 14, 3)}Paid</span>`;

  return `${header(done ? 'Delivery confirmed' : 'Order status', catalogHref)}<main class="wrap">
  <div class="win"><div class="badge">${icon(bad ? 'x' : 'check', 44, 3)}</div><h2>${headline}</h2><p class="mut">${done ? 'Your order was delivered successfully.' : pending ? 'Complete payment to receive your delivery code.' : bad ? 'See the current status below.' : 'Your order has been placed.'}</p></div>
  <div class="card id"><div><small>Order ID</small><b>${esc(o.display_id || o.id)}</b></div>${statusTag}</div>
  <div class="card"><div class="sum">${thumb(o.product)}<div style="flex:1"><strong>${esc(o.product.name)}</strong><div class="mut">Quantity ${o.quantity}</div></div><span class="price">${ngn(o.product.price_ngn * o.quantity)}</span></div>
  <div class="lines"><div class="row"><span>Delivery fee</span><span>${ngn(o.delivery_fee_ngn)}</span></div><div class="row tot"><span>Total</span><span class="price">${ngn(o.total_ngn)}</span></div></div></div>
  ${codeSection(o)}
  ${bad ? '' : `<div class="card"><h2>Order status</h2><ol class="tl">${STEPS.map(([l, s], i) => `<li class="${i <= r ? 'done' : ''} ${i === r && !done ? 'cur' : ''}"><i>${i <= r ? icon('check', 14, 3.5) : ''}</i>${l}${i === r && !done ? `<span>${s}</span>` : ''}</li>`).join('')}</ol></div>`}
  <div class="stack"><a class="btn" href="${catalogHref}">Continue shopping</a><a class="btn alt" target="_blank" rel="noopener" href="${disputeHref}">${icon('help', 20)}Report a problem</a></div></main>`;
};

function loadOrder() {
  const id = qs('id');
  if (!id) {
    fail(root, new Error('Missing order reference.'));
    return;
  }
  api.order(id).then(o => {
    if (!render(root, o, view)) return;
    const btn = $('#refresh');
    if (btn) btn.onclick = loadOrder;

    if (o.status === 'Pending Payment' && !pollTimer) {
      pollTimer = setInterval(loadOrder, 3000);
    } else if (o.status !== 'Pending Payment' && pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  }).catch(e => {
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
    fail(root, e);
  });
}

loadOrder();
})();