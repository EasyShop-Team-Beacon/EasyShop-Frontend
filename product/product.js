(function () {
const { api, $, ngn, esc, qs, icon, star, header, thumb, render, fail } = ES;
const root = $('#app'), slug = qs('slug') || api.sellerSlug();
const stock = n => n < 1 ? '<span class="tag low">Sold out</span>' : n <= 2 ? `<span class="tag low">Only ${n} left</span>` : '<span class="tag">In stock</span>';
const view = ({ seller: s, product: p }) => `${header('Product details', '../catalog/catalog.html?slug=' + esc(slug))}
<div class="pd"><div class="pd-img">${thumb(p)}<button class="fav" id="fav" aria-label="Save to favourites" aria-pressed="false">${icon('heart', 22)}</button><span class="cnt">1 / 5</span></div>
<div class="pd-body"><div class="pd-head"><div><h2 class="pd-name">${esc(p.name)}</h2><div class="price pd-price">${ngn(p.price_ngn)}</div></div>${stock(p.stock)}</div>
<div class="pd-meta">${star(p.rating)}<span>120 reviews</span></div><p class="pd-desc">${esc(p.description)}</p>
<div class="perks"><span>${icon('shield', 16)}Secure payment</span><span>${icon('truck', 16)}Nationwide delivery</span><span>${icon('lock', 16)}Pay-on-delivery code</span></div>
<div class="card row"><strong id="ql">Quantity</strong><div class="qty" role="group" aria-labelledby="ql"><button id="m" aria-label="Decrease quantity">${icon('minus', 20)}</button><output id="n" aria-live="polite">1</output><button id="p" aria-label="Increase quantity">${icon('plus', 20)}</button></div></div>
<div class="card pd-seller"><div class="av" aria-hidden="true">${esc(s.name[0])}</div><div><strong>${esc(s.name)}</strong><div class="mut">Verified seller &middot; ${s.rating} rating</div></div><a href="../catalog/catalog.html?slug=${esc(slug)}">View store</a></div>
<div class="card pd-info"><span class="ic">${icon('truck', 22)}</span><div><strong>Delivery information</strong><div class="mut">Nationwide delivery, 2 to 5 working days</div></div></div>
<div class="pd-bar"><div class="sub"><span>Subtotal</span><strong id="sub"></strong></div><div class="acts">
<a class="btn alt" target="_blank" rel="noopener" href="https://wa.me/${esc(s.whatsapp)}?text=${encodeURIComponent('Hi, I want to negotiate the price of ' + p.name)}">${icon('chat', 20)}Negotiate</a><a class="btn" id="buy" href="#">Buy now</a></div></div></div></div>`;
api.product(slug, qs('id')).then(d => {
  if (!render(root, d, view)) return; const p = d.product, max = Math.max(0, p.stock); let qty = Math.min(Math.max(1, +qs('qty') || 1), Math.max(1, max));
  const sync = () => { $('#n').textContent = qty; $('#sub').textContent = ngn(p.price_ngn * qty); $('#m').disabled = qty <= 1; $('#p').disabled = qty >= max;
    const b = $('#buy'); b.setAttribute('aria-disabled', max < 1); max < 1 ? b.removeAttribute('href') : b.href = `../checkout/checkout.html?slug=${encodeURIComponent(slug)}&id=${encodeURIComponent(p.id)}&qty=${qty}`; };
  $('#m').onclick = () => { qty--; sync(); }; $('#p').onclick = () => { qty++; sync(); };
  $('#fav').onclick = e => { const b = e.currentTarget; b.classList.toggle('on'); b.setAttribute('aria-pressed', b.classList.contains('on')); }; sync();
}).catch(e => fail(root, e));
})();
