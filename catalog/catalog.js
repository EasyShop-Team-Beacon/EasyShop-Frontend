(function () {
const { api, $, ngn, esc, qs, icon, header, thumb, render, fail } = ES;
const root = $('#app'); let d, cat = 'all', q = '', first = true; const fav = new Set();
const card = (p, i) => `<a class="pc" style="animation-delay:${first ? i * 60 : 0}ms" href="../product/product.html?slug=${esc(d.seller.slug)}&id=${esc(p.id)}" aria-label="${esc(p.name)}, ${ngn(p.price_ngn)}">
  ${thumb(p)}${p.stock <= 2 ? `<span class="tag low">Only ${p.stock} left</span>` : ''}
  <button class="fav ${fav.has(p.id) ? 'on' : ''}" data-f="${esc(p.id)}" aria-label="Save ${esc(p.name)}" aria-pressed="${fav.has(p.id)}">${icon('heart', 20)}</button>
  <div class="pb"><div><b>${esc(p.name)}</b><span class="price">${ngn(p.price_ngn)}</span></div><span class="go" aria-hidden="true">${icon('plus', 20, 2.4)}</span></div></a>`;
const shell = s => `${header('EasyShop')}<section class="hero"><div class="in"><div class="av" aria-hidden="true">${esc(s.name[0])}</div><div><h2>${esc(s.name)}</h2><span class="vb"><i>${icon('check', 12, 3.5)}</i>Verified seller</span><p>${esc(s.tagline)}</p></div></div></section>
<section class="stats" aria-label="Why shop here"><div><span class="ic">${icon('truck', 20)}</span><span><b>Nationwide</b>Delivery</span></div><div><span class="ic">${icon('shield', 20)}</span><span><b>Secure</b>Payments</span></div><div><span class="ic">${icon('star', 20)}</span><span><b>${s.rating} rated</b>Trusted by ${esc(s.reviews)}</span></div></section>
<div class="tools"><div class="srch">${icon('search', 20)}<input id="q" type="search" placeholder="Search bags, shoes, accessories" aria-label="Search products" value="${esc(q)}"></div>
<div class="chips" role="group" aria-label="Categories">${[['all', 'All products'], ['bags', 'Bags'], ['shoe', 'Shoes']].map(([k, l]) => `<button class="chip" data-c="${k}" aria-pressed="${cat === k}">${l}</button>`).join('')}</div></div>
<div class="sec"><h2>Popular products</h2><span id="cnt"></span></div><main class="catalog-main"><div class="grid" id="g"></div></main>`;
const list = () => { const l = d.products.filter(p => (cat === 'all' || p.category === cat) && p.name.toLowerCase().includes(q));
  $('#g').innerHTML = l.map(card).join('') || '<p class="empty">No products match your search.</p>'; $('#cnt').textContent = l.length + (l.length === 1 ? ' item' : ' items'); first = false; };
api.catalog(qs('slug') || api.sellerSlug()).then(x => { d = x; if (!render(root, d, () => shell(d.seller))) return; list();
  $('#q').oninput = e => { q = e.target.value.trim().toLowerCase(); list(); };
  root.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { cat = b.dataset.c; root.querySelectorAll('[data-c]').forEach(x => x.setAttribute('aria-pressed', x === b)); list(); });
  $('#g').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; e.preventDefault(); const id = b.dataset.f; fav.has(id) ? fav.delete(id) : fav.add(id); b.classList.toggle('on'); b.setAttribute('aria-pressed', fav.has(id)); };
}).catch(e => fail(root, e));
})();
