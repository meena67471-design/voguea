'use strict';
/* VOGUEA: one script shared by every page. Sections: data, storage, shell, cards, pages. */

/* ---------- data ---------- */
// Unsplash photo IDs (Unsplash License). Swap an ID here to change a photo everywhere.
const PHOTOS = {
  hero:'1587493688116-27d56bed7b85', trench:'1724709972210-4beb408de580', blazerWhite:'1618491609764-0dc04604a02a',
  sweaterCream:'1765337210176-1bb643f4776b', dress:'1626008671820-5491df0bca1b', blazerSand:'1559127452-829071a09516',
  coatOat:'1543270122-2b8544b8a4de', coatCamel:'1627637454030-5ddd536e06e5', shirt:'1520823591453-587fd10f9ae4',
  suit:'1495264537403-93658651aaea', knit:'1729946369564-b7bad491cc3b', satchel:'1473188588951-666fce8e7c68',
  sling:'1585488433963-2e35fb083e52', watch:'1767009951341-73a7c96e1aab', wallet:'1629139033414-76f3c0eacf84'
};
const FALLBACK = 'assets/images/fallback.svg';
function photo(key, w = 700, h = 875, focus) {
  const crop = focus ? `crop=focalpoint&fp-x=.5&fp-y=${focus}&fp-z=1.7` : 'crop=faces,entropy';
  return `https://images.unsplash.com/photo-${PHOTOS[key]}?auto=format&q=75&fit=crop&w=${w}&h=${h}&${crop}`;
}

const COLORS = { Sand:'#C9B08C', Ivory:'#EDE6D6', Charcoal:'#2B2B2B', Camel:'#A9774B', Cognac:'#8A4B25', White:'#FBFAF7', Oat:'#D8CBB5' };
const CARE = { wool:'Dry clean only. Brush gently after wear.', cotton:'Machine wash cold, dry flat, warm iron.', knit:'Hand wash cold and dry flat.', leather:'Wipe with a soft dry cloth. Keep away from water.', watch:'Wipe clean. Avoid soaking the leather strap.' };
// id, name, category, price (₹), popularity, colours, material, care, description
const PRODUCTS = [
  ['trench','Atelier Trench Coat','women',12900,92,['Sand','Charcoal'],'Water-resistant cotton twill','cotton','A clean-lined trench with a soft drape, made to layer over knitwear or a slip dress.'],
  ['blazerWhite','Studio White Blazer','women',8900,81,['White','Sand'],'Viscose and linen blend','wool','A light, sharply cut blazer that takes denim somewhere smarter.'],
  ['sweaterCream','Contrast Collar Sweater','women',5400,88,['Ivory','Oat'],'Cotton and merino knit','knit','A cream knit finished with a brown collar. Relaxed through the body.'],
  ['dress','Ivory Sleeveless Dress','women',9800,74,['Ivory'],'Crepe with a soft lining','wool','A pared-back sleeveless dress with fluid movement for warm evenings.'],
  ['blazerSand','Sand Longline Blazer','women',9400,69,['Sand','Charcoal'],'Wool-touch suiting','wool','An easy, longer blazer in warm sand. Wear it with shorts or wide trousers.'],
  ['coatOat','Oat City Coat','women',11500,85,['Oat','Camel'],'Wool blend','wool','A warm everyday coat that sits well over jeans and fine knits.'],
  ['coatCamel','Camel Overcoat','men',13500,90,['Camel','Charcoal'],'Wool blend with satin lining','wool','A structured overcoat in a rich brown, cut to fit over tailoring.'],
  ['shirt','Everyday White Shirt','men',3900,78,['White','Oat'],'Washed cotton poplin','cotton','A soft white shirt with a relaxed cut. Better with every wash.'],
  ['suit','Charcoal Tailored Jacket','men',10900,66,['Charcoal'],'Stretch wool suiting','wool','A dark tailored jacket with a neat shoulder and two-button front.'],
  ['knit','Studio Crew Sweater','men',5900,71,['Charcoal','Oat'],'Brushed cotton knit','knit','A substantial crew-neck sweater for cool mornings.'],
  ['satchel','Heritage Leather Satchel','accessories',7900,95,['Cognac'],'Full-grain leather','leather','A roomy satchel that softens and darkens with use.'],
  ['sling','Minimal Sling Bag','accessories',4900,83,['Cognac','Charcoal'],'Smooth leather','leather','A compact bag for keys, phone and cards, worn across the body.'],
  ['watch','Amber Dial Watch','accessories',14900,76,['Cognac'],'Steel case, leather strap','watch','A vintage-style watch with a warm dial and a leather strap.'],
  ['wallet','Black Bifold Wallet','accessories',2900,64,['Charcoal'],'Grained leather','leather','A slim bifold with card slots and a full-length note pocket.']
].map(([id,name,cat,price,pop,colors,material,care,desc], order) => ({ id,name,cat,price,pop,colors,material,care:CARE[care],desc,order,
  sizes: cat === 'accessories' ? ['One size'] : ['XS','S','M','L','XL'] }));
const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
const ARRIVALS = ['trench','shirt','sweaterCream','watch'];

/* ---------- helpers and storage ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => '₹' + n.toLocaleString('en-IN');
const params = new URLSearchParams(location.search);
const FREE_FROM = 10000, SHIPPING = 250, MAX_QTY = 10;
const memory = {}; // used when the browser blocks localStorage

function read(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return key in memory ? memory[key] : fallback; }
}
function write(key, value) {
  memory[key] = value;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* keep in memory */ }
}
const getCart = () => { const c = read('voguea_cart', []); return Array.isArray(c) ? c.filter(i => i && byId[i.id] && i.qty > 0) : []; };
const getWish = () => { const w = read('voguea_wishlist', []); return Array.isArray(w) ? w.filter(id => byId[id]) : []; };
const saveCart = c => { write('voguea_cart', c); updateCounts(); };
const saveWish = w => { write('voguea_wishlist', w); updateCounts(); };

function addToCart(id, size, color, qty = 1) {
  const cart = getCart(), p = byId[id];
  color = color || p.colors[0];
  const item = cart.find(i => i.id === id && i.size === size && i.color === color);
  if (item) item.qty = Math.min(MAX_QTY, item.qty + qty);
  else cart.push({ id, size, color, qty });
  saveCart(cart);
  toast(`${p.name} added to your cart`, 'cart.html', 'View cart');
}
function toggleWish(id) {
  const w = getWish(), on = !w.includes(id);
  saveWish(on ? [...w, id] : w.filter(x => x !== id));
  $$(`[data-wish="${id}"]`).forEach(b => paintWish(b, on));
  toast(on ? `${byId[id].name} saved to your wishlist` : `${byId[id].name} removed from your wishlist`, on && 'wishlist.html', 'View');
}
function paintWish(b, on) {
  b.setAttribute('aria-pressed', on);
  const label = `${on ? 'Remove' : 'Save'} ${byId[b.dataset.wish].name} ${on ? 'from' : 'to'} wishlist`;
  b.setAttribute('aria-label', label);
  const text = $('.wish-text', b); if (text) text.textContent = on ? 'Saved to Wishlist' : 'Add to Wishlist';
}
function totals(cart = getCart()) {
  const subtotal = cart.reduce((s, i) => s + byId[i.id].price * i.qty, 0);
  const shipping = !subtotal || subtotal >= FREE_FROM ? 0 : SHIPPING;
  return { subtotal, shipping, total: subtotal + shipping };
}
const totalLines = t => `<div class="line"><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
  <div class="line"><span>Shipping</span><span>${t.shipping ? money(t.shipping) : 'Free'}</span></div>
  <div class="line total"><span>Total</span><span>${money(t.total)}</span></div>`;

/* ---------- shared header, footer, dialogs ---------- */
const ICON = {
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  heart:'<path d="M12 20s-8-4.9-8-11a4.4 4.4 0 0 1 8-2.6A4.4 4.4 0 0 1 20 9c0 6.1-8 11-8 11Z"/>',
  bag:'<path d="M5 8h14l-1 12H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>',
  menu:'<path d="M3 7h18M3 12h18M3 17h18"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  check:'<path d="m4 12 5 5L20 6"/>'
};
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

function shell() {
  const page = document.body.dataset.page;
  const nav = [['index.html','Home', page === 'index'], ['shop.html','Shop', page === 'shop'], ['index.html#collections','Collections'], ['index.html#about','About']];
  $('#site-header').outerHTML = `
  <p class="note">Free shipping on orders of ${money(FREE_FROM)} or more</p>
  <header class="header"><div class="wrap bar">
    <button class="icon-btn menu-btn" aria-label="Menu" aria-expanded="false" aria-controls="nav">${icon('menu')}</button>
    <a class="logo" href="index.html">VOGUEA</a>
    <nav class="nav" id="nav" aria-label="Main">${nav.map(([h,t,on]) => `<a href="${h}" ${on ? 'aria-current="page"' : ''}>${t}</a>`).join('')}
      <button class="link account-link" data-open="account">Account</button></nav>
    <div class="icons">
      <button class="icon-btn" data-open="search" aria-label="Search">${icon('search')}</button>
      <a class="icon-btn" href="wishlist.html" data-count="wish">${icon('heart')}<span class="count" aria-hidden="true"></span></a>
      <a class="icon-btn" href="cart.html" data-count="cart">${icon('bag')}<span class="count" aria-hidden="true"></span></a>
      <button class="icon-btn account" data-open="account" aria-label="Account">${icon('user')}</button>
    </div>
  </div></header>`;

  $('#site-footer').outerHTML = `
  <footer class="footer"><div class="wrap">
    <div class="cols">
      <div><a class="logo" href="index.html">VOGUEA</a><p>Timeless essentials and contemporary fashion.</p></div>
      <div><h2>Shop</h2><ul><li><a href="shop.html?cat=women">Women</a></li><li><a href="shop.html?cat=men">Men</a></li><li><a href="shop.html?cat=accessories">Accessories</a></li></ul></div>
      <div><h2>Explore</h2><ul><li><a href="index.html#about">About</a></li><li><a href="wishlist.html">Wishlist</a></li><li><a href="cart.html">Cart</a></li></ul></div>
      <div><h2>Follow</h2><ul>${[['Instagram','https://www.instagram.com/'],['Pinterest','https://www.pinterest.com/'],['YouTube','https://www.youtube.com/']].map(([n,u]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a></li>`).join('')}</ul></div>
    </div>
    <small>© ${new Date().getFullYear()} VOGUEA. Demo store for portfolio use. Photography from Unsplash.</small>
  </div></footer>
  <dialog id="search" aria-labelledby="search-title"><button class="icon-btn close" data-close aria-label="Close">${icon('close')}</button>
    <h2 id="search-title">Search VOGUEA</h2>
    <form action="shop.html"><label class="field"><span>What are you looking for?</span><input type="search" name="q" required></label><button class="btn block">Search</button></form></dialog>
  <dialog id="account" aria-labelledby="account-title"><button class="icon-btn close" data-close aria-label="Close">${icon('close')}</button><div id="account-body"></div></dialog>
  <div class="toast" role="status" aria-live="polite"></div>`;

  const btn = $('.menu-btn'), menu = $('#nav');
  const setMenu = open => { menu.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); btn.innerHTML = icon(open ? 'close' : 'menu'); };
  btn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a,button')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); btn.focus(); } });
}

function renderAccount() {
  const name = read('voguea_user', '');
  $('#account-body').innerHTML = name
    ? `<h2 id="account-title">Hello, ${esc(name)}</h2><p>You're signed in to the demo account.</p><p><a class="link" href="wishlist.html">View your wishlist</a></p><button class="btn ghost block" data-signout>Sign out</button>`
    : `<h2 id="account-title">Sign in</h2><form id="login" novalidate>
        <label class="field"><span>Name</span><input name="name" autocomplete="given-name"><small class="error"></small></label>
        <label class="field"><span>Email</span><input name="email" type="email" autocomplete="email"><small class="error"></small></label>
        <button class="btn block">Sign in</button><p class="muted">Demo only. No password, and nothing leaves your browser.</p></form>`;
}

let toastTimer;
function toast(text, href, label) {
  const t = $('.toast');
  t.innerHTML = `<span>${esc(text)}</span>${href ? `<a href="${href}">${label}</a>` : ''}`;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

function updateCounts() {
  const counts = { cart: getCart().reduce((s, i) => s + i.qty, 0), wish: getWish().length };
  $$('[data-count]').forEach(a => {
    const k = a.dataset.count, n = counts[k];
    $('.count', a).textContent = n; $('.count', a).hidden = !n;
    a.setAttribute('aria-label', k === 'cart' ? `Cart, ${n} ${n === 1 ? 'item' : 'items'}` : `Wishlist, ${n} saved`);
  });
}

/* ---------- validation ---------- */
const RULES = {
  name: v => v.length >= 2 || 'Enter your full name.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Enter an email address like name@example.com.',
  phone: v => (/^\+?[\d\s()-]+$/.test(v) && v.replace(/\D/g,'').length >= 10 && v.replace(/\D/g,'').length <= 15) || 'Enter a phone number with 10 to 15 digits.',
  address: v => v.length >= 5 || 'Enter your street address.',
  city: v => v.length >= 2 || 'Enter your city.',
  state: v => v.length >= 2 || 'Enter your state.',
  zip: v => /^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/.test(v) || 'Enter a postal code (3 to 10 characters).'
};
function checkField(input) {
  const rule = RULES[input.name]; if (!rule) return true;
  const result = rule(input.value.trim()), ok = result === true;
  input.setAttribute('aria-invalid', !ok);
  $('.error', input.closest('.field')).textContent = ok ? '' : result;
  return ok;
}
function validate(form) {
  const bad = $$('input', form).filter(i => !checkField(i));
  if (bad[0]) bad[0].focus();
  return !bad.length;
}

/* ---------- product cards ---------- */
const media = (p, w, h, extra = '') => `<img src="${photo(p.id, w, h)}" alt="${esc(p.name)}" loading="lazy" ${extra}>`;
const heartButton = p => `<button class="icon-btn heart" data-wish="${p.id}">${icon('heart')}</button>`;
const quickButton = p => `<button data-quick="${p.id}" aria-label="Quick add ${esc(p.name)}">Quick add</button>`;
const card = p => `<article class="card">
  <div class="media">
    <a href="product.html?id=${p.id}">${media(p, 600, 750)}<img class="alt" src="${photo(p.id, 600, 750, .38)}" alt="" loading="lazy"></a>
    ${heartButton(p)}<div class="quick">${quickButton(p)}</div>
  </div>
  <h3><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
  <div class="card-meta"><span>${money(p.price)}</span><span class="muted">${p.cat[0].toUpperCase() + p.cat.slice(1)}</span></div>
</article>`;
function fill(el, html) { el.innerHTML = html; $$('[data-wish]', el).forEach(b => paintWish(b, getWish().includes(b.dataset.wish))); }
const empty = (title, text, href, label, level = 'h2') => `<div class="empty"><${level}>${title}</${level}><p class="muted">${text}</p><a class="btn" href="${href}">${label}</a></div>`;

/* ---------- pages ---------- */
const PAGES = {
  index() {
    fill($('#arrivals'), ARRIVALS.map(id => card(byId[id])).join(''));
    fill($('#trending'), [...PRODUCTS].sort((a,b) => b.pop - a.pop).filter(p => !ARRIVALS.includes(p.id)).slice(0,4).map(card).join(''));
    $('#newsletter').addEventListener('submit', e => {
      e.preventDefault();
      const input = e.target.email, msg = $('.msg', e.target), ok = RULES.email(input.value.trim());
      input.setAttribute('aria-invalid', ok !== true);
      msg.textContent = ok === true ? "You're on the list. (Demo: no email will be sent.)" : ok;
      if (ok === true) e.target.reset();
    });
  },

  shop() {
    const top = Math.ceil(Math.max(...PRODUCTS.map(p => p.price)) / 500) * 500;
    const cats = ['all','women','men','accessories'];
    const state = { cat: cats.includes(params.get('cat')) ? params.get('cat') : 'all', q: params.get('q') || '',
      sort: ['new','popular','low','high'].includes(params.get('sort')) ? params.get('sort') : 'new', max: top };
    const range = $('#max');
    range.min = Math.ceil(Math.min(...PRODUCTS.map(p => p.price)) / 500) * 500; range.max = top; range.value = top;
    $('#q').value = state.q; $('#sort').value = state.sort;
    $('#tabs').innerHTML = cats.map(c => `<button data-cat="${c}">${c[0].toUpperCase() + c.slice(1)}</button>`).join('');
    const sorts = { new:(a,b) => a.order - b.order, popular:(a,b) => b.pop - a.pop, low:(a,b) => a.price - b.price, high:(a,b) => b.price - a.price };

    function render() {
      const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      const list = PRODUCTS.filter(p => (state.cat === 'all' || p.cat === state.cat) && p.price <= state.max &&
        words.every(w => `${p.name} ${p.material} ${p.desc} ${p.cat}`.toLowerCase().split(/[^a-z]+/).some(t => t.startsWith(w) || (w.length > 3 && t.includes(w))))).sort(sorts[state.sort]);
      $$('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === state.cat));
      $('#max-out').textContent = money(state.max);
      $('#result').textContent = `${list.length} ${list.length === 1 ? 'piece' : 'pieces'}`;
      fill($('#products'), list.map(card).join(''));
      $('#products').nextElementSibling?.remove();
      if (!list.length) {
        $('#products').insertAdjacentHTML('afterend', '<div class="empty"><h2>Nothing matches those filters</h2><p class="muted">Try another word, a higher price or a different category.</p><button class="btn" id="reset">Clear filters</button></div>');
        $('#reset').onclick = () => { Object.assign(state, { cat:'all', q:'', max:top }); $('#q').value = ''; range.value = top; render(); };
      }
    }
    $('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { state.cat = b.dataset.cat; render(); } });
    $('#tools').addEventListener('input', () => { state.q = $('#q').value; state.sort = $('#sort').value; state.max = +range.value; render(); });
    $('#tools').addEventListener('submit', e => e.preventDefault());
    render();
  },

  product() {
    const root = $('#product'), p = params.has('id') ? byId[params.get('id')] : PRODUCTS[0];
    if (!p || !Object.hasOwn(byId, p.id)) { root.innerHTML = empty("We couldn't find that piece", 'It may have moved. Browse the full collection instead.', 'shop.html', 'Go to the shop', 'h1'); return; }
    document.title = `${p.name} | VOGUEA`;
    const views = [['Full view'], ['Upper detail', .32], ['Lower detail', .7]];
    const radios = (name, list, checked, swatch) => list.map(v => `<label class="${swatch ? 'swatch' : ''}" ${swatch ? `title="${v}"` : ''}><input type="radio" name="${name}" value="${v}" ${v === checked ? 'checked' : ''}><span ${swatch ? `style="--c:${COLORS[v]}"` : ''}>${swatch ? `<b class="sr">${v}</b>` : v}</span></label>`).join('');
    const related = [...PRODUCTS.filter(x => x.cat === p.cat && x !== p), ...PRODUCTS.filter(x => x.cat !== p.cat)].slice(0,4);
    fill(root, `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="shop.html">Shop</a> / <a href="shop.html?cat=${p.cat}">${p.cat[0].toUpperCase() + p.cat.slice(1)}</a> / <span aria-current="page">${p.name}</span></nav>
    <div class="pdp">
      <div class="gallery">
        <div class="thumbs">${views.map(([label, f], i) => `<button data-view="${i}" aria-pressed="${!i}" aria-label="${label}"><img src="${photo(p.id, 160, 200, f)}" alt=""></button>`).join('')}</div>
        <div class="media"><img id="main-img" src="${photo(p.id, 1100, 1375)}" alt="${p.name}, full view"></div>
      </div>
      <div class="info">
        <h1>${p.name}</h1><p class="price">${money(p.price)}</p><p>${p.desc}</p>
        <form id="buy">
          <fieldset><legend>Colour: <span id="color-name">${p.colors[0]}</span></legend><div class="opts">${radios('color', p.colors, p.colors[0], true)}</div></fieldset>
          <fieldset><legend>Size</legend><div class="opts">${radios('size', p.sizes, p.sizes.length === 1 ? p.sizes[0] : '')}</div><p class="error" id="size-error" role="alert"></p></fieldset>
          <fieldset><legend>Quantity</legend><div class="qty"><button type="button" data-step="-1" aria-label="Decrease quantity" disabled>−</button><output id="qty" aria-live="polite">1</output><button type="button" data-step="1" aria-label="Increase quantity">+</button></div></fieldset>
          <div class="buy"><button class="btn">Add to Cart</button><button type="button" class="btn ghost" data-wish="${p.id}"><span class="wish-text"></span></button></div>
        </form>
        <div class="details">
          <details open><summary>Material and care</summary><p>${p.material}. ${p.care}</p></details>
          <details><summary>Product details</summary><p>Category: ${p.cat}. Available in ${p.colors.join(' and ').toLowerCase()}. Photos show one colourway.</p></details>
          <details><summary>Shipping and returns</summary><p>Free shipping from ${money(FREE_FROM)}, otherwise ${money(SHIPPING)}. This is a demo store, so nothing is shipped.</p></details>
        </div>
      </div>
    </div>
    <section class="section" aria-labelledby="rel"><div class="head"><h2 id="rel">You may also like</h2></div><div class="grid">${related.map(card).join('')}</div></section>`);

    let qty = 1;
    const form = $('#buy');
    root.addEventListener('click', e => {
      const view = e.target.closest('[data-view]'), step = e.target.closest('[data-step]');
      if (view) {
        const [label, f] = views[view.dataset.view], img = $('#main-img');
        img.src = photo(p.id, 1100, 1375, f); img.alt = `${p.name}, ${label.toLowerCase()}`;
        $$('[data-view]').forEach(b => b.setAttribute('aria-pressed', b === view));
      }
      if (step) {
        qty = Math.min(MAX_QTY, Math.max(1, qty + +step.dataset.step));
        $('#qty').textContent = qty;
        $('[data-step="-1"]', form).disabled = qty === 1; $('[data-step="1"]', form).disabled = qty === MAX_QTY;
      }
    });
    form.addEventListener('change', () => { const d = new FormData(form); $('#color-name').textContent = d.get('color'); if (d.get('size')) $('#size-error').textContent = ''; });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = new FormData(form), size = d.get('size');
      if (!size) { $('#size-error').textContent = 'Choose a size to continue.'; $('[name=size]', form).focus(); return; }
      addToCart(p.id, size, d.get('color'), qty);
    });
  },

  cart() {
    const root = $('#cart');
    function render() {
      const cart = getCart();
      if (!cart.length) { root.innerHTML = empty('Your cart is empty', 'Add a piece you like and it will wait for you here.', 'shop.html', 'Continue Shopping'); return; }
      root.innerHTML = `<div class="split"><ul>${cart.map((i, n) => { const p = byId[i.id]; return `
        <li class="row"><a class="media" href="product.html?id=${p.id}">${media(p, 220, 275)}</a>
          <div><h2 class="serif" style="font-size:20px"><a href="product.html?id=${p.id}">${p.name}</a></h2>
            <p class="muted">${esc(i.color)}, ${esc(i.size)}</p><p class="muted">${money(p.price)} each</p>
            <div class="qty"><button data-n="${n}" data-d="-1" aria-label="Decrease quantity of ${p.name}" ${i.qty <= 1 ? 'disabled' : ''}>−</button><output>${i.qty}</output><button data-n="${n}" data-d="1" aria-label="Increase quantity of ${p.name}" ${i.qty >= MAX_QTY ? 'disabled' : ''}>+</button></div></div>
          <div class="row-end"><strong>${money(p.price * i.qty)}</strong><button class="link" data-n="${n}" data-remove aria-label="Remove ${p.name}">Remove</button></div></li>`; }).join('')}</ul>
        <aside class="panel"><h2>Order summary</h2>${totalLines(totals(cart))}
          <a class="btn block" href="checkout.html">Proceed to Checkout</a><a class="btn ghost block" href="shop.html">Continue Shopping</a></aside></div>`;
    }
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-n]'); if (!b) return;
      const cart = getCart(), n = +b.dataset.n; if (!cart[n]) return;
      const d = b.dataset.d;
      if (d) cart[n].qty = Math.min(MAX_QTY, Math.max(1, cart[n].qty + +d));
      else cart.splice(n, 1);
      saveCart(cart); render();
      if (d) { const again = $(`[data-n="${n}"][data-d="${d}"]:not(:disabled)`, root) || $(`[data-n="${n}"][data-d]:not(:disabled)`, root); again?.focus(); }
    });
    render(); window.addEventListener('storage', render);
  },

  wishlist() {
    const root = $('#wishlist');
    function render() {
      const list = getWish().map(id => byId[id]);
      if (!list.length) { root.innerHTML = empty('Nothing saved yet', 'Tap the heart on any piece to keep it here.', 'shop.html', 'Browse the shop'); return; }
      root.innerHTML = `<div class="grid">${list.map(p => `
        <article class="card wish"><a class="media" href="product.html?id=${p.id}">${media(p, 600, 750)}</a>
          <h2 class="serif" style="font-size:18px;margin-top:14px">${p.name}</h2><p>${money(p.price)}</p>
          <label><span class="sr">Size for ${p.name}</span><select>${p.sizes.map(s => `<option ${s === 'M' ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
          <button class="btn" data-move="${p.id}">Move to Cart</button><button class="link" data-drop="${p.id}">Remove</button></article>`).join('')}</div>`;
    }
    root.addEventListener('click', e => {
      const move = e.target.closest('[data-move]'), drop = e.target.closest('[data-drop]');
      const id = move?.dataset.move || drop?.dataset.drop; if (!id) return;
      if (move) addToCart(id, $('select', move.closest('.card')).value);
      else toast(`${byId[id].name} removed from your wishlist`);
      saveWish(getWish().filter(x => x !== id)); render();
    });
    render(); window.addEventListener('storage', render);
  },

  checkout() {
    const root = $('#checkout'), cart = getCart();
    if (!cart.length) { root.innerHTML = empty('There is nothing to check out', 'Your cart is empty. Add a piece first.', 'shop.html', 'Continue Shopping'); return; }
    const field = (name, label, type, auto, full) => `<label class="field ${full ? 'full' : ''}"><span>${label}</span><input name="${name}" type="${type}" autocomplete="${auto}" required><small class="error" aria-live="polite"></small></label>`;
    const mini = i => `<div class="mini"><div class="media">${media(byId[i.id], 120, 150)}</div><div>${byId[i.id].name}<br><span class="muted">${esc(i.color)}, ${esc(i.size)}, qty ${i.qty}</span></div><span>${money(byId[i.id].price * i.qty)}</span></div>`;
    root.innerHTML = `<div class="split">
      <form class="form" id="order" novalidate>
        <h2>Customer information</h2><div class="form-grid">
          ${field('name','Full name','text','name',true)}${field('email','Email','email','email')}${field('phone','Phone number','tel','tel')}
          ${field('address','Shipping address','text','street-address',true)}${field('city','City','text','address-level2')}${field('state','State','text','address-level1')}${field('zip','Postal code','text','postal-code')}
        </div>
        <fieldset class="pay"><legend>Payment method (demo)</legend>
          ${['Cash on delivery','UPI (demo)','Card (demo)'].map((m, i) => `<label><input type="radio" name="pay" value="${m}" ${!i ? 'checked' : ''}>${m}</label>`).join('')}
          <p class="muted">No payment is taken and no card details are requested.</p></fieldset>
        <button class="btn block" style="margin-top:20px">Place Order</button>
      </form>
      <aside class="panel"><h2>Order summary</h2>${cart.map(mini).join('')}${totalLines(totals(cart))}<p><a class="link" href="cart.html">Edit cart</a></p></aside></div>`;
    const form = $('#order');
    form.addEventListener('focusout', e => { if (e.target.value) checkField(e.target); });
    form.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') checkField(e.target); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validate(form)) return;
      const items = getCart(); if (!items.length) { location.href = 'cart.html'; return; }
      const d = Object.fromEntries(new FormData(form));
      write('voguea_order', { number: 'VG' + Date.now().toString().slice(-8), items, ...totals(items), name: d.name.trim(), email: d.email.trim(),
        ship: [d.address, d.city, d.state, d.zip].map(s => s.trim()).join(', '), pay: d.pay });
      saveCart([]);
      location.href = 'order-success.html';
    });
  },

  'order-success'() {
    const root = $('#success'), o = read('voguea_order', null);
    if (!o || !Array.isArray(o.items)) { root.innerHTML = empty('No recent order', 'Place a demo order and its summary will appear here.', 'shop.html', 'Continue Shopping', 'h1'); return; }
    const items = o.items.filter(i => byId[i.id]);
    root.innerHTML = `<div class="tick">${icon('check')}</div><h1>Thank You for Your Order!</h1>
      <p class="muted" style="margin-top:16px">Order ${esc(o.number)} for ${esc(o.name)}. This is a demo, so no email is sent and nothing ships.</p>
      <div class="panel"><h2>Order summary</h2>
        ${items.map(i => `<div class="line"><span>${byId[i.id].name} <span class="muted">(${esc(i.size)}) × ${+i.qty}</span></span><span>${money(byId[i.id].price * i.qty)}</span></div>`).join('')}
        ${totalLines(o)}<p class="muted" style="margin-top:16px">Ship to: ${esc(o.ship)}<br>Payment: ${esc(o.pay)}<br>Email: ${esc(o.email)}</p></div>
      <a class="btn" href="shop.html">Continue Shopping</a>`;
  }
};

/* ---------- start and global events ---------- */
// A failed photo is replaced with the local fallback image.
function imageFailed(img) { if (img.tagName === 'IMG' && !img.src.endsWith(FALLBACK)) img.src = FALLBACK; }
document.addEventListener('error', e => imageFailed(e.target), true);

document.addEventListener('click', e => {
  const t = e.target;
  const wish = t.closest('[data-wish]'); if (wish) return toggleWish(wish.dataset.wish);
  const quick = t.closest('[data-quick]');
  if (quick) {
    const p = byId[quick.dataset.quick];
    if (p.sizes.length === 1) return addToCart(p.id, p.sizes[0]);
    const box = quick.parentElement; box.classList.add('open');
    box.innerHTML = `<div class="sizes-pop" data-for="${p.id}"><p>Choose a size</p>${p.sizes.map(s => `<button data-size="${s}" aria-label="Add size ${s}">${s}</button>`).join('')}</div>`;
    $('button', box).focus(); return;
  }
  const size = t.closest('[data-size]');
  if (size) addToCart(size.parentElement.dataset.for, size.dataset.size);
  // close any open size picker after a choice or an outside click
  $$('.quick.open').forEach(box => {
    if (size || !box.contains(t)) { const p = byId[$('.sizes-pop', box).dataset.for]; box.classList.remove('open'); box.innerHTML = quickButton(p); }
  });
  const opener = t.closest('[data-open]');
  if (opener) { if (opener.dataset.open === 'account') renderAccount(); $('#' + opener.dataset.open).showModal(); }
  if (t.closest('[data-close]') || t.tagName === 'DIALOG') t.closest('dialog').close();
  if (t.closest('[data-signout]')) { write('voguea_user', ''); renderAccount(); toast('Signed out'); }
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'login') return;
  e.preventDefault();
  if (!validate(e.target)) return;
  write('voguea_user', e.target.elements.name.value.trim());
  $('#account').close(); toast('Signed in to the demo account');
});

shell();
$$('img[data-img]').forEach(img => { img.src = photo(img.dataset.img, +img.dataset.w, +img.dataset.h); });
PAGES[document.body.dataset.page]?.();
updateCounts();
window.addEventListener('storage', updateCounts);
window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
