(function () {
const { api, $, ngn, esc, qs, icon, star, header, thumb, render, fail } = ES;
const root = $('#app'), slug = qs('slug') || api.sellerSlug();
const stock = (n, status) => (n < 1 || status === 'Sold Out')
  ? '<span class="tag low">Sold out</span>'
  : n <= 2 ? `<span class="tag low">Only ${n} left</span>` : '<span class="tag">In stock</span>';

const view = ({ seller: s, product: p }) => {
  const photos = p.photos || [];
  const totalPhotos = photos.length;
  const canNegotiate = p.has_floor !== false && p.stock > 0 && p.status !== 'Sold Out' && Boolean(s.whatsapp);
  const negText = encodeURIComponent(`NEGOTIATE ${s.slug} ${p.id} Hi, I want to negotiate the price of ${p.name}`);
  const actsStyle = canNegotiate ? '' : ' style="grid-template-columns:1fr"';

  return `${header('Product details', '../catalog/catalog.html?slug=' + encodeURIComponent(slug))}
<div class="pd"><div class="pd-img" id="img-wrap">${thumb(p)}<button class="fav" id="fav" aria-label="Save to favourites" aria-pressed="false">${icon('heart', 22)}</button>${totalPhotos > 1 ? `<span class="cnt" id="cnt">1 / ${totalPhotos}</span>` : ''}</div>
<div class="pd-body"><div class="pd-head"><div><h2 class="pd-name">${esc(p.name)}</h2><div class="price pd-price">${ngn(p.price_ngn)}</div></div>${stock(p.stock, p.status)}</div>
<div class="pd-meta">${star(p.rating)}<span>${esc(s.reviews)} reviews</span></div><p class="pd-desc">${esc(p.description)}</p>
<div class="perks"><span>${icon('shield', 16)}Secure payment</span><span>${icon('truck', 16)}Nationwide delivery</span><span>${icon('lock', 16)}Pay-on-delivery code</span></div>
<div class="card row"><strong id="ql">Quantity</strong><div class="qty" role="group" aria-labelledby="ql"><button id="m" aria-label="Decrease quantity">${icon('minus', 20)}</button><output id="n" aria-live="polite">1</output><button id="p" aria-label="Increase quantity">${icon('plus', 20)}</button></div></div>
<div class="card pd-seller"><div class="av" aria-hidden="true">${esc((s.name || 'E')[0])}</div><div><strong>${esc(s.name)}</strong><div class="mut">Verified seller &middot; ${s.rating} rating</div></div><a href="../catalog/catalog.html?slug=${encodeURIComponent(slug)}">View store</a></div>
<div class="card pd-info"><span class="ic">${icon('truck', 22)}</span><div><strong>Delivery information</strong><div class="mut">${s.default_delivery_fee_ngn > 0 ? `Standard nationwide delivery (${ngn(s.default_delivery_fee_ngn)})` : 'Nationwide delivery, 2 to 5 working days'}</div></div></div>
<div class="pd-bar"><div class="sub"><span>Subtotal</span><strong id="sub"></strong></div><div class="acts"${actsStyle}>
${canNegotiate ? `<a class="btn alt" target="_blank" rel="noopener" href="https://wa.me/${esc(s.whatsapp)}?text=${negText}">${icon('chat', 20)}Negotiate</a>` : ''}<a class="btn" id="buy" href="#">Buy now</a></div></div></div></div>`;
};

api.product(slug, qs('id')).then(d => {
  if (!render(root, d, view)) return;
  const p = d.product;
  const available = p.status === 'Sold Out' ? 0 : Math.max(0, p.stock);
  let qty = Math.min(Math.max(1, +qs('qty') || 1), Math.max(1, available));
  let photoIdx = 0;

  if (p.photos && p.photos.length > 1) {
    $('#img-wrap').onclick = e => {
      if (e.target.closest('button')) return;
      photoIdx = (photoIdx + 1) % p.photos.length;
      const img = $('#img-wrap img');
      if (img) img.src = p.photos[photoIdx].url;
      const cnt = $('#cnt');
      if (cnt) cnt.textContent = `${photoIdx + 1} / ${p.photos.length}`;
    };
  }

  const sync = () => {
    $('#n').textContent = qty;
    $('#sub').textContent = ngn(p.price_ngn * qty);
    $('#m').disabled = available < 1 || qty <= 1;
    $('#p').disabled = available < 1 || qty >= available;
    const b = $('#buy');
    b.setAttribute('aria-disabled', available < 1);
    if (available < 1) {
      b.textContent = 'Sold out';
      b.removeAttribute('href');
    } else {
      b.textContent = 'Buy now';
      b.href = `../checkout/checkout.html?slug=${encodeURIComponent(slug)}&id=${encodeURIComponent(p.id)}&qty=${qty}`;
    }
  };

  $('#m').onclick = () => { if (qty > 1) { qty--; sync(); } };
  $('#p').onclick = () => { if (qty < available) { qty++; sync(); } };
  $('#fav').onclick = e => {
    const b = e.currentTarget;
    b.classList.toggle('on');
    b.setAttribute('aria-pressed', b.classList.contains('on'));
  };
  sync();
}).catch(e => fail(root, e));
})();