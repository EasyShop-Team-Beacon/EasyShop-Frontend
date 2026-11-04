(function () {
const { api, $, ngn, esc, qs, icon, header, thumb, render, fail } = ES;
const root = $('#app'), STEPS = [['Order placed', 'The seller is preparing your order.'], ['Out for delivery', 'Your item is on the way.'], ['Delivered', 'Your order has arrived.']], rank = { paid: 0, dispatched: 1, delivered: 2 };
const view = o => { const r = rank[o.status] ?? 0, done = r === 2;
 return `${header(done ? 'Delivery confirmed' : 'Order status', '../catalog/catalog.html')}<main class="wrap">
 <div class="win"><div class="badge">${icon('check', 44, 3)}</div><h2>${done ? 'Delivery confirmed' : qs('new') ? 'Payment successful' : 'Order status'}</h2><p class="mut">${done ? 'Your order was delivered successfully.' : 'Your order has been placed.'}</p></div>
 <div class="card id"><div><small>Order ID</small><b>${esc(o.id)}</b></div><span class="tag">${icon('check', 14, 3)}Paid</span></div>
 <div class="card"><div class="sum">${thumb(o.product)}<div style="flex:1"><strong>${esc(o.product.name)}</strong><div class="mut">Quantity ${o.quantity}</div></div><span class="price">${ngn(o.product.price_ngn * o.quantity)}</span></div>
 <div class="lines"><div class="row"><span>Delivery fee</span><span>${ngn(o.delivery_fee_ngn)}</span></div><div class="row tot"><span>Total paid</span><span class="price">${ngn(o.total_ngn)}</span></div></div></div>
 ${done ? `<div class="card row" style="justify-content:flex-start;gap:16px"><span class="tag" style="padding:12px">${icon('lock', 22)}</span><div><strong>Delivery code verified</strong><div class="mut">The 4-digit code was used to confirm delivery.</div></div></div>`
 : `<div class="card dcode"><div class="row"><strong>Your delivery code</strong>${icon('lock', 22)}</div><div class="digits" aria-label="Delivery code ${esc(o.delivery_code)}">${[...esc(o.delivery_code)].map(n => `<span>${n}</span>`).join('')}</div><p>Give this code to the rider only after you have checked the item and you are happy with it.</p></div>`}
 <div class="card"><h2>Order status</h2><ol class="tl">${STEPS.map(([l, s], i) => `<li class="${i <= r ? 'done' : ''} ${i === r && !done ? 'cur' : ''}"><i>${i <= r ? icon('check', 14, 3.5) : ''}</i>${l}${i === r && !done ? `<span>${s}</span>` : ''}</li>`).join('')}</ol></div>
 <div class="stack"><a class="btn" href="../catalog/catalog.html">Continue shopping</a><a class="btn alt" target="_blank" rel="noopener" href="https://wa.me/2348000000000">${icon('help', 20)}Report a problem</a></div></main>`; };
api.order(qs('id')).then(o => render(root, o, view)).catch(e => fail(root, e));
})();
