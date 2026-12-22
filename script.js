const $ = s => document.querySelector(s);
const app = $('#app');
const CATS = { 'Engine Parts': '⚙️', 'Brakes & Tires': '🛞', 'Lighting & Electrical': '💡', Accessories: '🧰' };
// Change IMG to a folder of real photos named p1.jpg, p2.jpg ... and set EXT = 'jpg'
const EXT = 'svg';
const VEH = { Maruti: { Swift: 'Hatchback', Baleno: 'Hatchback', Brezza: 'SUV' }, Hyundai: { Creta: 'SUV', i20: 'Hatchback', Venue: 'SUV' }, Honda: { City: 'Sedan', Amaze: 'Sedan' }, Toyota: { Innova: 'SUV', Fortuner: 'SUV' }, Tata: { Nexon: 'SUV', Harrier: 'SUV' }, Mahindra: { Thar: 'SUV', XUV700: 'SUV' } };
const P = ROWS.map(([name, brand, cat, sub, price, mrp, type, color, fits, rating], i) => ({ id: i + 1, name, brand, cat, sub, price, mrp, fits, rating, img: `images/p${i + 1}.${EXT}` }));
const STAGES = ['Order placed', 'Packed', 'Shipped', 'Delivered'];
let S;
try { S = JSON.parse(localStorage.getItem('az')); } catch {}
S = Object.assign({ cart: {}, wish: [], orders: [], users: [], user: null, vehicles: [], veh: null, coupon: '' }, S || {});
const save = () => { try { localStorage.setItem('az', JSON.stringify(S)); } catch {} };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const money = n => '₹' + Math.round(n).toLocaleString('en-IN');
const stars = r => `<span class="stars">${'★'.repeat(Math.round(r))}${'☆'.repeat(5 - Math.round(r))}</span> ${r}`;
const prod = id => P.find(p => p.id == id);
const toast = m => { const t = $('#toast'); t.textContent = m; t.className = 'show'; setTimeout(() => t.className = '', 2200); };
const opts = (l, sel) => l.map(o => `<option ${o === sel ? 'selected' : ''}>${esc(o)}</option>`).join('');
const fits = (p, v) => !v || p.fits === 'All' || p.fits.includes(v.make);
const fitTag = p => !S.veh ? '' : fits(p, S.veh) ? `<span class="ok">✓ Fits ${esc(S.veh.model)}</span>` : `<span class="bad">✗ Not for ${esc(S.veh.model)}</span>`;
function totals() {
  const sub = Object.entries(S.cart).reduce((t, [id, q]) => t + prod(id).price * q, 0);
  const off = S.coupon === 'AUTO10' ? sub * 0.1 : 0, ship = sub === 0 || sub - off >= 999 ? 0 : 99, gst = (sub - off) * 0.18;
  return { sub, off, ship, gst, total: sub - off + ship + gst };
}
const card = p => `<article class="card"><a href="#product/${p.id}"><img src="${p.img}" alt="${esc(p.name)}"></a>
  <small>${esc(p.brand)} · ${esc(p.sub)}</small><h3><a href="#product/${p.id}">${esc(p.name)}</a></h3><div>${stars(p.rating)}</div>
  <div><span class="price">${money(p.price)}</span> <span class="old">${money(p.mrp)}</span> <span class="tag">${Math.round((1 - p.price / p.mrp) * 100)}% OFF</span></div>${fitTag(p)}
  <div class="row"><button class="primary" data-act="add" data-id="${p.id}">Add to cart</button><button data-act="wish" data-id="${p.id}" aria-label="Wishlist">${S.wish.includes(p.id) ? '❤️' : '🤍'}</button></div></article>`;
const tracker = o => { const s = Math.min(3, Math.floor((Date.now() - o.at) / 30000)); return `<div class="track">${STAGES.map((x, i) => `<span class="${i <= s ? 'on' : ''}">${x}</span>`).join('')}</div>`; };
const vehicleForm = (id, btn) => `<div class="finder"><select id="${id}-make" aria-label="Make">${opts(Object.keys(VEH))}</select><select id="${id}-model" aria-label="Model">${opts(Object.keys(VEH.Maruti))}</select><button class="primary" data-act="${btn}" data-id="${id}">${{ setveh: 'Find parts', check: 'Check fit', addveh: 'Save vehicle' }[btn]}</button></div>`;

let F = { cat: 'All', brand: 'All', max: 0, vt: 'All', q: '', sort: 'Featured', mine: false }, timer;
function list() {
  let l = P.filter(p => (F.cat === 'All' || p.cat === F.cat) && (F.brand === 'All' || p.brand === F.brand) && (!F.max || p.price <= F.max)
    && (F.vt === 'All' || p.fits === 'All' || [].concat(p.fits).some(m => Object.keys(VEH[m]).some(k => VEH[m][k] === F.vt)))
    && (p.name + p.brand + p.sub).toLowerCase().includes(F.q.toLowerCase()) && (!F.mine || fits(p, S.veh)));
  const s = { 'Price: low to high': (a, b) => a.price - b.price, 'Price: high to low': (a, b) => b.price - a.price, 'Top rated': (a, b) => b.rating - a.rating }[F.sort];
  if (s) l.sort(s);
  $('#pl').innerHTML = l.map(card).join('') || '<p>No parts match your filters.</p>';
  $('#pc').textContent = l.length + ' parts';
}
const views = {
  home: () => `<section class="hero"><div><h1>Genuine parts. Built to last.</h1><p>Engine, brakes, tires, lighting and accessories for every ride, delivered to your door.</p><a class="btn primary" href="#products">Shop all parts</a>
    <h3 style="margin-top:18px">Select your vehicle</h3>${vehicleForm('hero', 'setveh')}</div><img src="images/phero.svg" alt="Tire"></section>
    <h2>Shop by category</h2><div class="cats">${Object.entries(CATS).map(([c, i]) => `<a class="cat" href="#products/${encodeURIComponent(c)}"><span>${i}</span>${c}</a>`).join('')}</div>
    <h2>Hot deals</h2><div class="grid">${P.slice().sort((a, b) => b.mrp / b.price - a.mrp / a.price).slice(0, 4).map(card).join('')}</div>
    <h2>Featured products</h2><div class="grid">${P.filter(p => p.rating >= 4.7).slice(0, 4).map(card).join('')}</div>
    <h2>Why AutoZone</h2><div class="why"><div><b>100% Genuine</b><br>Authorised brands only</div><div><b>Fast delivery</b><br>Free above ₹999</div><div><b>Fit guarantee</b><br>Check compatibility first</div><div><b>7-day returns</b><br>Hassle-free</div></div>`,
  products(c) {
    F = { cat: c || 'All', brand: 'All', max: 0, vt: 'All', sort: 'Featured', q: F.pq ? F.q : '', mine: !!F.mine, pq: false };
    return `<h2>${esc(F.cat === 'All' ? 'All parts' : F.cat)} <small id="pc"></small></h2><div class="layout"><aside>
    <label>Category<select data-f="cat">${opts(['All', ...Object.keys(CATS)], F.cat)}</select></label>
    <label>Brand<select data-f="brand">${opts(['All', ...new Set(P.map(p => p.brand))])}</select></label>
    <label>Vehicle type<select data-f="vt">${opts(['All', 'Hatchback', 'Sedan', 'SUV'])}</select></label>
    <label>Max price<select data-f="max"><option value="0">Any</option><option value="1000">Up to ₹1,000</option><option value="3000">Up to ₹3,000</option><option value="6000">Up to ₹6,000</option></select></label>
    <label>Sort<select data-f="sort">${opts(['Featured', 'Price: low to high', 'Price: high to low', 'Top rated'])}</select></label>
    ${S.veh ? `<label><span><input type="checkbox" data-f="mine" ${F.mine ? 'checked' : ''}> Fits my ${esc(S.veh.make)} ${esc(S.veh.model)}</span></label>` : '<small>Select a vehicle on the home page to check fitment.</small>'}</aside><div class="grid" id="pl"></div></div>`;
  },
  product(id) {
    const p = prod(id); if (!p) return '<p>Part not found.</p>';
    return `<div class="two"><img class="big" src="${p.img}" alt="${esc(p.name)}"><div><small>${esc(p.brand)}</small><h1>${esc(p.name)}</h1><p>${stars(p.rating)}</p>
    <p><span class="price">${money(p.price)}</span> <span class="old">${money(p.mrp)}</span> <span class="tag">${Math.round((1 - p.price / p.mrp) * 100)}% OFF</span></p><p class="ok">In stock · Free delivery above ₹999</p>
    <h3>Check compatibility</h3>${vehicleForm('chk', 'check')}<p id="res">${fitTag(p)}</p>
    <div class="row"><button class="primary" data-act="add" data-id="${p.id}">Add to cart</button><button data-act="wish" data-id="${p.id}">${S.wish.includes(p.id) ? '❤️ Saved' : '🤍 Wishlist'}</button></div></div></div>
    <h2>Specifications</h2><table>${[['Brand', p.brand], ['Category', `${p.cat} / ${p.sub}`], ['Compatible makes', p.fits === 'All' ? 'Universal' : p.fits.join(', ')], ['Warranty', '12 months'], ['Part no.', 'AZ-' + (1000 + p.id)]].map(([k, v]) => `<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join('')}</table>
    <h2>Related products</h2><div class="grid">${P.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4).map(card).join('')}</div>`;
  },
  cart() {
    const ids = Object.keys(S.cart), t = totals();
    if (!ids.length) return '<h2>Your cart is empty</h2><a class="btn primary" href="#products">Browse parts</a>';
    return `<h2>Shopping cart</h2><div class="scroll"><table>${ids.map(i => `<tr><td><img src="${prod(i).img}" width="70" alt=""></td><td>${esc(prod(i).name)}</td><td><button data-act="dec" data-id="${i}">−</button> ${S.cart[i]} <button data-act="add" data-id="${i}">+</button></td><td>${money(prod(i).price * S.cart[i])}</td><td><button data-act="rm" data-id="${i}">Remove</button></td></tr>`).join('')}</table></div>
    <div class="row"><input id="cp" placeholder="Coupon (try AUTO10)" value="${esc(S.coupon)}"><button data-act="coupon">Apply</button></div>
    <p>Subtotal ${money(t.sub)} · Discount −${money(t.off)} · Shipping ${money(t.ship)} · GST 18% ${money(t.gst)}</p><h2>Total ${money(t.total)}</h2><a class="btn primary" href="#checkout">Proceed to checkout</a>`;
  },
  checkout() {
    if (!S.user) return '<p>Please <a href="#login"><u>log in</u></a> to checkout.</p>';
    if (!Object.keys(S.cart).length) return '<p>Your cart is empty.</p>';
    const t = totals();
    return `<h2>Checkout</h2><div class="two"><form class="f" data-form="order"><input name="name" placeholder="Full name" required value="${esc(S.user.name)}"><input name="phone" type="tel" pattern="[0-9]{10}" placeholder="10-digit phone" required><textarea name="address" placeholder="Shipping address" required></textarea><input name="pin" pattern="[0-9]{6}" placeholder="Pincode" required>
    <label>Payment<select name="pay">${opts(['Cash on delivery', 'UPI', 'Credit/Debit card'])}</select></label><button class="primary">Place order</button></form>
    <div><h3>Order summary</h3><table>${Object.keys(S.cart).map(i => `<tr><td>${esc(prod(i).name)} × ${S.cart[i]}</td><td>${money(prod(i).price * S.cart[i])}</td></tr>`).join('')}<tr><td>Shipping</td><td>${money(t.ship)}</td></tr><tr><td>GST 18%</td><td>${money(t.gst)}</td></tr><tr><th>Total</th><th>${money(t.total)}</th></tr></table></div></div>`;
  },
  account() {
    if (!S.user) return views.login();
    return `<h2>Hello, ${esc(S.user.name)}</h2><p>${esc(S.user.email)} <button data-act="logout">Log out</button></p>
    <h2>Saved vehicles</h2>${S.vehicles.map((v, i) => `<p>🚗 ${esc(v.make)} ${esc(v.model)} <button data-act="delveh" data-id="${i}">Remove</button></p>`).join('') || '<p>No vehicles saved.</p>'}${vehicleForm('sv', 'addveh')}
    <h2>Order history</h2>${S.orders.slice().reverse().map(o => `<div class="card"><b>${esc(o.id)}</b> · ${new Date(o.at).toLocaleDateString()} · ${money(o.total)}<br>${o.items.map(esc).join(', ')}<br><small>${esc(o.pay)} · ${esc(o.address)}</small>${tracker(o)}</div>`).join('') || '<p>No orders yet.</p>'}
    <h2>Wishlist</h2><div class="grid">${S.wish.map(prod).filter(Boolean).map(card).join('') || '<p>Nothing saved yet.</p>'}</div>`;
  },
  login: () => `<h2>Login or register</h2><form class="f" data-form="auth"><input name="name" placeholder="Name (for registration)"><input name="email" type="email" placeholder="Email" required><input name="password" type="password" minlength="6" placeholder="Password (6+ characters)" required><button class="primary" value="login">Log in</button><button class="navy" value="register">Register</button></form>`,
  about: () => `<h2>Our story</h2><p>AutoZone started in Chennai with a simple promise: genuine parts at fair prices, delivered fast. Today we serve thousands of drivers across India.</p><h2>Mission</h2><p>Keep every vehicle safe, reliable and on the road.</p><h2>Team</h2><div class="grid">${[['Rahul', 'Founder & CEO'], ['Sneha', 'Head of Sourcing'], ['Vikram', 'Customer Support']].map(([n, r]) => `<div class="card"><h3>👤 ${n}</h3>${r}</div>`).join('')}</div>`,
  contact: () => `<h2>Contact us</h2><div class="two"><div><p>📍 45 Auto Nagar, Chennai 600001</p><p>📞 +91 90000 00000</p><p>✉️ support@autozone.example</p><p>🕒 Mon to Sat, 9 AM to 8 PM</p></div><form class="f" data-form="contact"><input name="name" placeholder="Name" required><input name="email" type="email" placeholder="Email" required><textarea name="msg" rows="4" placeholder="How can we help?" required></textarea><button class="primary">Send message</button></form></div>`
};
function render() {
  clearInterval(timer);
  const [page, ...a] = (location.hash.slice(1) || 'home').split('/').map(decodeURIComponent);
  app.innerHTML = (views[page] || views.home)(...a);
  if (page === 'products') list();
  if (page === 'account' && S.user) timer = setInterval(() => { if (!document.activeElement?.closest('form,select')) render(); }, 10000);
  counts(); scrollTo(0, 0);
}
function counts() { $('#cc').textContent = Object.values(S.cart).reduce((t, q) => t + q, 0); $('#acct').textContent = S.user ? 'Account' : 'Login'; }
const refresh = () => { save(); const y = scrollY; render(); scrollTo(0, y); };
const pick = id => ({ make: $('#' + id + '-make').value, model: $('#' + id + '-model').value });
const act = {
  add: id => { S.cart[id] = (S.cart[id] || 0) + 1; save(); counts(); location.hash === '#cart' ? refresh() : toast('Added to cart'); },
  dec: id => { S.cart[id] > 1 ? S.cart[id]-- : delete S.cart[id]; refresh(); },
  rm: id => { delete S.cart[id]; refresh(); },
  wish: id => { S.wish = S.wish.includes(id) ? S.wish.filter(x => x !== id) : [...S.wish, id]; refresh(); },
  coupon() { const c = $('#cp').value.trim().toUpperCase(); if (c && c !== 'AUTO10') return toast('Invalid coupon'); S.coupon = c; refresh(); },
  setveh(id) { S.veh = pick(id); save(); toast(`Showing parts for ${S.veh.model}`); F.mine = true; location.hash = '#products'; },
  check(id) { S.veh = pick(id); save(); $('#res').innerHTML = fitTag(prod(location.hash.split('/')[1])); },
  addveh(id) { S.vehicles.push(pick(id)); refresh(); },
  delveh: i => { S.vehicles.splice(i, 1); refresh(); },
  logout: () => { S.user = null; save(); render(); }
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (el) act[el.dataset.act](el.dataset.id.length < 3 && !isNaN(el.dataset.id) ? +el.dataset.id : el.dataset.id);
  if (e.target.id === 'burger') $('#nav').classList.toggle('open');
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id?.endsWith('-make')) $('#' + t.id.replace('make', 'model')).innerHTML = opts(Object.keys(VEH[t.value]));
  if (t.dataset.f) { F[t.dataset.f] = t.type === 'checkbox' ? t.checked : t.dataset.f === 'max' ? +t.value : t.value; list(); }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, d = Object.fromEntries(new FormData(f)), type = f.dataset.form;
  if (f.id === 'sf') { F.q = $('#q').value; F.pq = true; F.mine = false; location.hash === '#products' ? render() : location.hash = '#products'; return; }
  if (type === 'auth') {
    const email = d.email.toLowerCase(), u = S.users.find(x => x.email === email);
    if (e.submitter.value === 'register') {
      if (u) return toast('Email already registered');
      const n = { name: d.name || email.split('@')[0], email, password: d.password }; S.users.push(n); S.user = { name: n.name, email };
    } else if (u?.password === d.password) S.user = { name: u.name, email };
    else return toast('Wrong email or password');
    save(); location.hash = Object.keys(S.cart).length ? '#checkout' : '#account'; return render();
  }
  if (type === 'contact') { f.reset(); return toast('Message sent (demo)'); }
  if (type === 'order') {
    const t = totals();
    S.orders.push({ id: 'AZ' + Date.now().toString().slice(-6), at: Date.now(), total: t.total, items: Object.keys(S.cart).map(i => `${prod(i).name} × ${S.cart[i]}`), pay: d.pay, address: `${d.address} - ${d.pin}` });
    S.cart = {}; S.coupon = ''; save(); toast('Order placed!'); location.hash = '#account'; render();
  }
});
addEventListener('hashchange', () => { $('#nav').classList.remove('open'); render(); });
render();
