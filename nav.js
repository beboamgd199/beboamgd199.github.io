/* nav.js - bottom tab bar: home (booking) / your orders / settings. Adds its own CSS. */
(function () {
 // extra nursing service: vital signs, with a thin line of details under the name
 if (typeof SERVICES !== 'undefined' && !SERVICES.nursing.some(x => x.id === 'vitals')) {
 SERVICES.nursing.push({ id: 'vitals', name: '\u0642\u064a\u0627\u0633\u0627\u062a \u062d\u064a\u0648\u064a\u0629', sub: '\u0636\u063a\u0637 \u0648\u0633\u0643\u0631 \u0648\u0623\u0643\u0633\u062c\u064a\u0646' });
 if (!('vitals' in PRICES)) PRICES.vitals = '';
 const baseCard = window.card;
 window.card = function (title, id, label, onClick) {
 const box = baseCard(title, id, label, onClick);
 const s = [...SERVICES.physio, ...SERVICES.nursing].find(x => x.id === id);
 if (s && s.sub) {
 const e = document.createElement('span');
 e.className = 'sub';
 e.textContent = s.sub;
 box.querySelector('strong').after(e);
 }
 return box;
 };
 }
})();
(function () {
 const $ = id => document.getElementById(id);
 const css = document.createElement('style');
 css.textContent = `
 body{padding-bottom:104px}
 #tabbar{position:fixed;bottom:0;left:0;right:0;z-index:6;display:flex;justify-content:center;
 padding:0 10px calc(10px + env(safe-area-inset-bottom,0px));pointer-events:none}
 #tabbar ul{pointer-events:auto;list-style:none;margin:0;padding:0;display:flex;width:min(460px,100%);
 height:70px;background:var(--card);border:1px solid var(--line);border-radius:24px;
 box-shadow:0 10px 30px #1d5fd633}
 #tabbar li{flex:1;position:relative}
 #tabbar li::before{content:'';position:absolute;left:50%;top:-26px;width:58px;height:58px;margin-left:-29px;
 border-radius:50%;background:linear-gradient(145deg,#5aaeff,var(--main));
 box-shadow:0 8px 22px #1d5fd688;transform:scale(0);transition:transform .45s cubic-bezier(.3,1.6,.5,1)}
 #tabbar li::after{content:'';position:absolute;left:50%;top:-33px;width:72px;height:72px;margin-left:-36px;
 border-radius:50%;border:2px dotted #5aaeff;opacity:0;transition:opacity .4s}
 #tabbar li.on::before{transform:scale(1)}
 #tabbar li.on::after{opacity:1;animation:tbspin 4s linear infinite}
 @keyframes tbspin{to{transform:rotate(360deg)}}
 #tabbar button{all:unset;position:relative;z-index:1;box-sizing:border-box;width:100%;height:100%;
 display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;
 color:var(--mut);cursor:pointer;-webkit-tap-highlight-color:transparent}
 #tabbar svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;
 stroke-linejoin:round;transition:transform .45s cubic-bezier(.3,1.6,.5,1)}
 #tabbar b{font-size:12px;transition:all .3s}
 #tabbar li.on button{color:#fff}
 #tabbar li.on svg{transform:translateY(-20px)}
 #tabbar li.on b{transform:translateY(-2px);background:var(--main);padding:1px 12px;border-radius:20px}
 #orders,#settings{padding:22px 5%;min-height:65vh;max-width:560px;margin:0 auto}
 .olist{display:grid;gap:12px}
 .ord,.srow{display:flex;align-items:center;justify-content:space-between;gap:10px;background:var(--card);
 border-radius:18px;padding:16px;box-shadow:0 6px 20px #12343b14}
 .art img.brand{aspect-ratio:1/1;max-width:250px;object-fit:contain;border-radius:30px;box-shadow:0 12px 30px #1d5fd655}
 .card .sub{display:block;font-size:13px;font-weight:300;color:var(--mut);opacity:.9}
 .ord strong{display:block}.ord small{color:var(--mut)}
 .chip{white-space:nowrap;border-radius:20px;padding:4px 14px;font-size:14px;font-weight:bold;
 background:var(--soft);color:var(--main)}
 .chip.ok{background:#1fae5422;color:#1fae54}.chip.no{background:#e5484d22;color:#e5484d}
 .srow a,.srow button.mini{border:0;border-radius:30px;background:var(--main);color:#fff;padding:8px 18px;
 font:inherit;cursor:pointer}
 .srow a{background:#1fae54}`;
 document.head.appendChild(css);

 const SVG = {
 home: '<path d="M3 11 12 3l9 8M5 10v10h14V10"/>',
 orders: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 9h6M9 13h6M9 17h4"/>',
 settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9M4 12h5M13 12h7"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/><circle cx="11" cy="12" r="2"/>'
 };
 const TABS = [['home', '\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629'], ['orders', '\u0637\u0644\u0628\u0627\u062a\u0643'], ['settings', '\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a']];
 const tabOf = p => (p === 'orders' || p === 'settings') ? p : 'home';
 const el = (tag, text, cls) => {
 const e = document.createElement(tag);
 if (text) e.textContent = text;
 if (cls) e.className = cls;
 return e;
 };
 const note = t => { const b = $('ordersBox'); b.className = 'olist note'; b.replaceChildren(el('p', t)); };

 function when(id) {
 const [d, h] = id.split('_');
 const t = window.care.times.find(x => String(x.hour) === h);
 return new Date(d + 'T00:00:00').toLocaleDateString('ar-EG',
 { weekday: 'long', day: 'numeric', month: 'long' }) + (t ? ' - ' + t.label : '');
 }
 function loginButton(after) {
 const b = el('button', '\u062a\u0633\u062c\u064a\u0644 \u062f\u062e\u0648\u0644', 'main-btn');
 b.type = 'button';
 b.onclick = async () => {
 if (window.openLogin) return window.openLogin(after);
 if (window.care) { await window.care.google(); after(); }
 };
 return b;
 }
 async function loadOrders() {
 note('\u0628\u0646\u062c\u064a\u0628 \u0637\u0644\u0628\u0627\u062a\u0643...');
 if (!window.care || !await window.care.ready())
 return note('\u0644\u0633\u0647 \u0627\u0644\u0645\u0648\u0642\u0639 \u0645\u0634 \u0645\u062a\u0648\u0635\u0644 \u0628\u0642\u0627\u0639\u062f\u0629 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a (firebaseConfig)');
 if (!window.care.user()) {
 note('\u0633\u062c\u0644 \u062f\u062e\u0648\u0644\u0643 \u0639\u0634\u0627\u0646 \u062a\u0634\u0648\u0641 \u0637\u0644\u0628\u0627\u062a\u0643');
 return $('ordersBox').append(loginButton(refresh));
 }
 try {
 const list = await window.care.orders();
 if (!list.length) return note('\u0645\u0641\u064a\u0634 \u0637\u0644\u0628\u0627\u062a \u0644\u0633\u0647');
 list.sort((a, b) => b.id.localeCompare(a.id));
 const ST = { accepted: ['\u062a\u0645 \u0627\u0644\u0642\u0628\u0648\u0644', 'ok'], rejected: ['\u0645\u0631\u0641\u0648\u0636', 'no'] };
 $('ordersBox').className = 'olist';
 $('ordersBox').replaceChildren(...list.map(o => {
 const [label, kind] = ST[o.status] || ['\u0642\u064a\u062f \u0627\u0644\u0645\u0631\u0627\u062c\u0639\u0629', ''];
 const row = el('div', '', 'ord'), info = el('div');
 info.append(el('strong', o.service), el('small', when(o.id)));
 row.append(info, el('span', label, 'chip ' + kind));
 return row;
 }));
 } catch (e) {
 console.error(e);
 note('\u0645\u0634 \u0642\u0627\u062f\u0631 \u0623\u062c\u064a\u0628 \u0637\u0644\u0628\u0627\u062a\u0643\u060c \u0627\u062a\u0623\u0643\u062f \u0625\u0646 \u0627\u0644\u0642\u0648\u0627\u0639\u062f (Rules) \u0645\u0646\u0634\u0648\u0631\u0629');
 }
 }
 async function loadSettings() {
 const a = $('acct'), slot = $('loginSlot');
 a.replaceChildren(el('span', '...'));
 slot.replaceChildren();
 const ok = window.care && await window.care.ready();
 const u = ok && window.care.user();
 const text = u ? (u.email || u.displayName || '\u0645\u0633\u062c\u0644 \u062f\u062e\u0648\u0644')
 : (ok ? '\u0645\u0634 \u0645\u0633\u062c\u0644 \u062f\u062e\u0648\u0644' : '\u0644\u0633\u0647 \u0627\u0644\u0645\u0648\u0642\u0639 \u0645\u0634 \u0645\u062a\u0648\u0635\u0644 \u0628\u0642\u0627\u0639\u062f\u0629 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a');
 a.replaceChildren(el('b', '\u062d\u0633\u0627\u0628\u0643'), el('br'), el('small', text));
 const old = $('acctBtn');
 if (old) old.remove();
 if (!ok) return;
 if (!u) return slot.append(loginButton(refresh));
 const b = el('button', '\u062e\u0631\u0648\u062c', 'mini');
 b.id = 'acctBtn';
 b.type = 'button';
 b.onclick = async () => { await window.care.logout(); refresh(); };
 a.parentNode.append(b);
 }
 function refresh() {
 if (!$('orders').hidden) loadOrders();
 if (!$('settings').hidden) loadSettings();
 }

 function init() {
 // hero: the logo replaces the house drawing (if the logo file is missing, the house stays)
 const art = document.querySelector('.art'), house = art && art.querySelector('svg');
 if (house) {
 const logo = new Image();
 logo.className = 'brand';
 logo.alt = '';
 logo.onerror = () => logo.replaceWith(house);
 logo.src = 'icon-512.png';
 house.replaceWith(logo);
 }
 document.querySelector('main').insertAdjacentHTML('beforeend',
 '<section id="orders" class="page" hidden><h2>\u0637\u0644\u0628\u0627\u062a\u0643</h2><div id="ordersBox" class="olist"></div></section>' +
 '<section id="settings" class="page" hidden><h2>\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a</h2><div class="olist">' +
 '<div class="srow"><div id="acct"></div></div><div id="loginSlot"></div>' +
 '<div class="srow"><b>\u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u063a\u0627\u0645\u0642</b><span id="modeSlot"></span></div>' +
 '<div class="srow"><b>\u062a\u0648\u0627\u0635\u0644 \u0645\u0639 \u0627\u0644\u062f\u0643\u062a\u0648\u0631</b><a id="waRow" target="_blank">\u0648\u0627\u062a\u0633\u0627\u0628</a></div></div></section>');
 const mode = $('mode');
 if (mode) $('modeSlot').append(mode);
 if (window.care) $('waRow').href = window.care.waLink('');

 const nav = el('nav');
 nav.id = 'tabbar';
 const ul = el('ul');
 TABS.forEach(([id, label]) => {
 const li = el('li');
 li.dataset.t = id;
 const b = el('button');
 b.type = 'button';
 b.innerHTML = '<svg viewBox="0 0 24 24">' + SVG[id] + '</svg><b></b>';
 b.querySelector('b').textContent = label;
 b.onclick = () => window.show(id === 'home' ? 'home' : id);
 li.append(b);
 ul.append(li);
 });
 nav.append(ul);
 document.body.append(nav);

 const original = window.show;
 window.show = page => {
 original(page);
 ul.querySelectorAll('li').forEach(li => li.classList.toggle('on', li.dataset.t === tabOf(page)));
 if (page === 'orders') loadOrders();
 if (page === 'settings') loadSettings();
 };
 ul.querySelector('li').classList.add('on');

 }
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
 else init();
})();
