/* admin.js - the brother's tab: every request, with accept / reject.
 Who is admin is decided only by the Firestore rules: if reading all bookings works, this account is the admin. */
(function () {
 const $ = id => document.getElementById(id);
 const el = (tag, text, cls) => {
 const e = document.createElement(tag);
 if (text) e.textContent = text;
 if (cls) e.className = cls;
 return e;
 };
 const URL_BASE = 'https://www.gstatic.com/firebasejs/10.12.2/';
 const PENDING = '\u0642\u064a\u062f \u0627\u0644\u0645\u0631\u0627\u062c\u0639\u0629';
 const ST = { accepted: ['\u062a\u0645 \u0627\u0644\u0642\u0628\u0648\u0644', 'ok'], rejected: ['\u0645\u0631\u0641\u0648\u0636', 'no'], done: ['\u062a\u0645 \u0627\u0644\u0625\u0646\u0647\u0627\u0621', 'ok'] };
 let fs, db;
 const ADMINS = ['beboamgd199@gmail.com', 'amgdavraim74@gmail.com'];
 const readAll = async () => (await fs.getDocs(fs.collection(db, 'bookings'))).docs
 .map(d => ({ id: d.id, ...d.data() }));
 function when(id) {
 const [d, h] = id.split('_');
 const t = window.care.times.find(x => String(x.hour) === h);
 return new Date(d + 'T00:00:00').toLocaleDateString('ar-EG',
 { weekday: 'long', day: 'numeric', month: 'long' }) + (t ? ' - ' + t.label : '');
 }
 async function setStatus(id, status) {
 const batch = fs.writeBatch(db);
 batch.update(fs.doc(db, 'bookings', id), { status });
 // a rejected appointment becomes free again
 if (status === 'rejected') batch.delete(fs.doc(db, 'slots', id));
 await batch.commit();
 }
 function row(o) {
 const card = el('div', '', 'req');
 const [label, kind] = ST[o.status] || [PENDING, ''];
 const head = el('div', '', 'req-head');
 head.append(el('strong', o.service), el('span', label, 'chip ' + kind));
 const tel = el('a', o.phone);
 tel.href = 'tel:' + o.phone;
 tel.dir = 'ltr';
 const wa = el('a', '\u0648\u0627\u062a\u0633\u0627\u0628 \u0627\u0644\u0639\u0645\u064a\u0644', 'req-wa');
 wa.href = 'https://wa.me/2' + String(o.phone).replace(/\D/g, '');
 wa.target = '_blank';
 const contact = el('div', '', 'req-head');
 contact.append(tel, wa);
 card.append(head, el('small', when(o.id)),
 el('div', o.name + ' - ' + o.age + ' \u0633\u0646\u0629'), contact, el('div', o.address));
 if (o.notes) card.append(el('small', o.notes));
 if (!o.status) {
 const actions = el('div', '', 'req-act');
 [['accepted', '\u062a\u0623\u0643\u064a\u062f', 'ok'], ['rejected', '\u0631\u0641\u0636', 'no']].forEach(([status, text, cls]) => {
 const b = el('button', text, cls);
 b.type = 'button';
 b.onclick = async () => {
 if (status === 'rejected' && !confirm('\u062a\u0631\u0641\u0636 \u0627\u0644\u0637\u0644\u0628 \u062f\u0647\u061f')) return;
 actions.querySelectorAll('button').forEach(x => x.disabled = true);
 try { await setStatus(o.id, status); load(); }
 catch (e) {
 console.error(e);
 actions.querySelectorAll('button').forEach(x => x.disabled = false);
 alert('\u0627\u0644\u062a\u0639\u062f\u064a\u0644 \u0645\u0627 \u0627\u062a\u062d\u0641\u0638\u0634\u060c \u062c\u0631\u0628 \u062a\u0627\u0646\u064a');
 }
 };
 actions.append(b);
 });
 card.append(actions);
 }
 return card;
 }
 async function load() {
 const box = $('adminBox');
 if (!box) return;
 try {
 const list = await readAll();
 // waiting requests first, then by appointment
 list.sort((a, b) => (a.status ? 1 : 0) - (b.status ? 1 : 0) || a.id.localeCompare(b.id));
 box.replaceChildren(...(list.length ? list.map(row)
 : [el('p', '\u0645\u0641\u064a\u0634 \u0637\u0644\u0628\u0627\u062a \u0644\u0633\u0647', 'note')]));
 } catch (e) {
 console.error(e);
 const u = window.care.user();
 const why = e && e.code === 'permission-denied'
 ? '\u0627\u0644\u0642\u0648\u0627\u0639\u062f \u0631\u0641\u0636\u062a \u0627\u0644\u062d\u0633\u0627\u0628 \u062f\u0647. \u0627\u062a\u0623\u0643\u062f \u0625\u0646 \u0627\u0644\u0625\u064a\u0645\u064a\u0644 \u0645\u0643\u062a\u0648\u0628 \u0641\u064a \u0627\u0644\u0640 Rules \u0648\u0625\u0646\u0643 \u062f\u062e\u0644\u062a \u0628\u062c\u0648\u062c\u0644'
 : '\u0645\u0634 \u0642\u0627\u062f\u0631 \u0623\u062c\u064a\u0628 \u0627\u0644\u0637\u0644\u0628\u0627\u062a\u060c \u062c\u0631\u0628 \u062a\u0627\u0646\u064a';
 const tip = el('p', (u ? u.email + (u.emailVerified ? '' : ' (not verified)') + ' - ' : '') + (e && e.code || ''), 'note');
 tip.dir = 'ltr';
 box.replaceChildren(el('p', why, 'note'), tip);
 }
 }
 const ICON = {
 admin: '<path d="M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h9"/>',
 today: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4M9 15h6"/>'
 };
 function addTab(id, title, label, inner) {
 if ($(id)) return;
 document.querySelector('main').insertAdjacentHTML('beforeend',
 '<section id="' + id + '" class="page" hidden><h2></h2>' + inner + '</section>');
 $(id).querySelector('h2').textContent = title;
 const li = el('li');
 li.dataset.t = id;
 const b = el('button');
 b.type = 'button';
 b.innerHTML = '<svg viewBox="0 0 24 24">' + ICON[id] + '</svg><b></b>';
 b.querySelector('b').textContent = label;
 b.onclick = () => window.show(id);
 li.append(b);
 document.querySelector('#tabbar ul').append(li);
 }
 function addTabs() {
 addTab('admin', '\u0645\u0631\u0627\u062c\u0639\u0629 \u0627\u0644\u0637\u0644\u0628\u0627\u062a', '\u0627\u0644\u0645\u0631\u0627\u062c\u0639\u0629', '<div id="adminBox" class="olist"></div>');
 addTab('today', '\u062d\u0633\u0627\u0628\u0627\u062a \u0627\u0644\u064a\u0648\u0645', '\u0627\u0644\u064a\u0648\u0645', '<input type="date" id="dayPick"><div id="todayBox" class="olist"></div>');
 const pick = $('dayPick');
 if (pick && !pick.value) { pick.value = ymd(new Date()); pick.onchange = loadToday; }
 }
 function removeTabs() {
 ['admin', 'today'].forEach(id => {
 const page = $(id);
 if (!page) return;
 const open = !page.hidden;
 page.remove();
 const li = document.querySelector('#tabbar li[data-t="' + id + '"]');
 if (li) li.remove();
 if (open) window.show('home');
 });
 }
 const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
 const money = v => {
 const t = String(v == null ? '' : v).replace(/[\u0660-\u0669]/g, c => c.charCodeAt(0) - 1632).replace(/[,\u060c\s]/g, '');
 return t === '' ? null : Number(t);
 };
 const okNum = n => n === null || (isFinite(n) && n >= 0 && n <= 100000);
 const r2 = n => Math.round(n * 100) / 100;
 const cashOf = o => o.cash != null ? Number(o.cash) : (o.wallet != null ? Math.max((Number(o.price) || 0) - Number(o.wallet), 0) : Number(o.price) || 0);
 const walletOf = o => o.wallet != null ? Number(o.wallet) : 0;
 function addStyle() {
 if ($('acctCss')) return;
 const st = el('style', `
 .acct{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0}
 .acct label{display:flex;flex-direction:column;gap:3px;font-size:11px;font-weight:bold;color:var(--mut);text-align:center}
 .acct input{width:100%;min-width:0;padding:10px 2px;border-radius:10px;border:1px solid #8886;font:inherit;font-size:15px;text-align:center;background:var(--card);color:var(--text)}
 .acct .wide{grid-column:1/-1}
 .chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
 .sumbox{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;font-weight:bold;text-align:center;padding:0;background:none;box-shadow:none}
 .sumbox div{padding:8px 2px;border-radius:12px;background:var(--card);font-size:11px;color:var(--mut)}.sumbox div b{display:block;font-size:16px;color:var(--text)}
 .sumbox .big{grid-column:1/-1;font-size:20px;padding:12px;border-radius:16px;background:var(--main);color:#fff}`);
 st.id = 'acctCss';
 document.head.append(st);
 }
 async function finish(o, f) {
 const price = money(f.price.value), mat = money(f.mat.value);
 let cash = money(f.cash.value), wallet = money(f.wallet.value);
 if (price === null || !okNum(price) || !okNum(mat) || !okNum(cash) || !okNum(wallet)) return alert('\u0627\u0643\u062a\u0628 \u0627\u0644\u0633\u0639\u0631 \u0648\u0628\u0627\u0642\u064a \u0627\u0644\u062e\u0627\u0646\u0627\u062a \u0623\u0631\u0642\u0627\u0645 \u0635\u062d');
 if (cash === null && wallet === null) cash = price;
 else if (cash === null) cash = r2(price - wallet);
 else if (wallet === null) wallet = r2(price - cash);
 if (cash < 0 || wallet < 0 || r2(cash + wallet) !== r2(price)) return alert('\u0627\u0644\u0643\u0627\u0634 + \u0627\u0644\u0645\u062d\u0641\u0638\u0629 \u0644\u0627\u0632\u0645 \u064a\u0633\u0627\u0648\u0648\u0627 \u0627\u0644\u0633\u0639\u0631 (' + price + ')');
 const batch = fs.writeBatch(db);
 batch.update(fs.doc(db, 'bookings', o.id), { status: 'done', price: r2(price), materials: r2(mat || 0), cash: r2(cash), wallet: r2(wallet || 0), doneDay: ymd(new Date()) });
 await batch.commit();
 return true;
 }
 function field(label, value, cls) {
 const w = el('label', '', cls || '');
 const i = el('input');
 i.type = 'text';
 i.inputMode = 'decimal';
 i.placeholder = '0';
 if (value != null && value !== '') i.value = value;
 w.append(el('span', label), i);
 return { w, i };
 }
 function mini(o, done) {
 const card = el('div', '', 'req');
 const head = el('div', '', 'req-head');
 head.append(el('strong', o.service), done ? el('span', o.price + ' \u062c\u0646\u064a\u0647', 'chip ok') : el('small', ''));
 if (!done) card.append(el('small', when(o.id)));
 card.append(head, el('div', o.name + ' - ' + o.phone));
 if (done) {
 const c = el('div', '', 'chips');
 c.append(el('span', '\u0643\u0627\u0634 ' + cashOf(o), 'chip'), el('span', '\u0645\u062d\u0641\u0638\u0629 ' + walletOf(o), 'chip'), el('span', '\u062e\u0627\u0645\u0627\u062a ' + (Number(o.materials) || 0), 'chip'));
 card.append(c);
 return card;
 }
 const mat = field('\u062e\u0627\u0645\u0627\u062a', o.materials), price = field('\u0627\u0644\u0633\u0639\u0631', o.price);
 const cash = field('\u0643\u0627\u0634', o.cash), wallet = field('\u0645\u062d\u0641\u0638\u0629', o.wallet);
 let touchedC = o.cash != null, touchedW = o.wallet != null;
 cash.i.oninput = () => { touchedC = true; const p = money(price.i.value), c = money(cash.i.value); if (!touchedW && p !== null && c !== null) wallet.i.value = Math.max(r2(p - c), 0) || ''; };
 wallet.i.oninput = () => { touchedW = true; const p = money(price.i.value), w = money(wallet.i.value); if (!touchedC && p !== null && w !== null) cash.i.value = Math.max(r2(p - w), 0) || ''; };
 const grid = el('div', '', 'acct');
 grid.append(mat.w, price.w, cash.w, wallet.w);
 card.append(grid);
 const b = el('button', '\u062a\u0645 \u0627\u0644\u0625\u0646\u0647\u0627\u0621', 'ok');
 b.type = 'button';
 b.style.cssText = 'border:0;border-radius:30px;padding:10px;font:inherit;color:#fff;background:#1fae54;cursor:pointer;width:100%';
 b.onclick = async () => {
 b.disabled = true;
 try { const r = await finish(o, { mat: mat.i, price: price.i, cash: cash.i, wallet: wallet.i }); if (r) loadToday(); else b.disabled = false; }
 catch (e) { console.error(e); b.disabled = false; alert('\u0627\u0644\u0625\u0646\u0647\u0627\u0621 \u0645\u0627 \u0627\u062a\u062d\u0641\u0638\u0634\u060c \u062c\u0631\u0628 \u062a\u0627\u0646\u064a'); }
 };
 card.append(b);
 return card;
 }
 async function loadToday() {
 const box = $('todayBox'), day = $('dayPick') && $('dayPick').value;
 if (!box || !day) return;
 addStyle();
 try {
 const every = (await readAll()).sort((a, b) => a.id.localeCompare(b.id));
 // a finished session counts on the day it was finished (older ones: on their booking day)
 const all = every.filter(o => (o.doneDay || o.id.slice(0, 10)) === day);
 // everything accepted and not finished yet, whatever its day
 const left = every.filter(o => o.status === 'accepted'), done = all.filter(o => o.status === 'done');
 const waiting = every.filter(o => !o.status).length;
 const sum = f => done.reduce((n, o) => n + f(o), 0);
 const total = sum(o => Number(o.price) || 0), cash = sum(cashOf), wallet = sum(walletOf), mats = sum(o => Number(o.materials) || 0);
 const sec = (t, n) => { const h = el('h3', t + ' (' + n + ')'); h.style.margin = '14px 0 4px'; return h; };
 const none = t => el('p', t, 'note');
 const sb = el('div', '', 'sumbox');
 const cell = (t, cls) => el('div', t, cls || '');
 sb.append(cell('\u062a\u0648\u062a\u0627\u0644 \u0627\u0644\u064a\u0648\u0645: ' + total + ' \u062c\u0646\u064a\u0647', 'big'), ...[['\u0643\u0627\u0634', cash], ['\u0645\u062d\u0641\u0638\u0629', wallet], ['\u062e\u0627\u0645\u0627\u062a', mats], ['\u0627\u0644\u0635\u0627\u0641\u064a', r2(total - mats)]].map(p => { const c = el('div', p[0]); c.append(el('b', String(p[1]))); return c; }));
 box.replaceChildren(
 sb,
 ...(waiting ? [none('\u0641\u064a\u0647 ' + waiting + ' \u0637\u0644\u0628 \u0644\u0633\u0647 \u0645\u062d\u062a\u0627\u062c \u0645\u0631\u0627\u062c\u0639\u0629 \u0641\u064a \u062a\u0628\u0648\u064a\u0628 \u0627\u0644\u0645\u0631\u0627\u062c\u0639\u0629')] : []),
 sec('\u0644\u0633\u0647 \u0647\u062a\u062a\u0639\u0645\u0644', left.length), ...(left.length ? left.map(o => mini(o, false)) : [none('\u0645\u0641\u064a\u0634 \u062c\u0644\u0633\u0627\u062a \u0645\u0633\u062a\u0646\u064a\u0629')]),
 sec('\u062e\u0644\u0635\u062a', done.length), ...(done.length ? done.map(o => mini(o, true)) : [none('\u0644\u0633\u0647 \u0645\u0641\u064a\u0634 \u062c\u0644\u0633\u0629 \u062e\u0644\u0635\u062a')]));
 } catch (e) {
 console.error(e);
 box.replaceChildren(el('p', '\u0645\u0634 \u0642\u0627\u062f\u0631 \u0623\u062c\u064a\u0628 \u0627\u0644\u062d\u0633\u0627\u0628\u0627\u062a', 'note'));
 }
 }
 // never more than one tab bar / settings / orders page, never two buttons for one tab
 function dedupe() {
 ['#tabbar', '#settings', '#orders', '#admin', '#today'].forEach(q =>
 document.querySelectorAll(q).forEach((x, i) => { if (i) x.remove(); }));
 const seen = new Set();
 document.querySelectorAll('#tabbar li').forEach(li => {
 if (seen.has(li.dataset.t)) li.remove(); else seen.add(li.dataset.t);
 });
 document.querySelectorAll('#settings .srow').forEach(r => {
 const key = r.firstElementChild && (r.firstElementChild.id || r.firstElementChild.textContent.trim());
 if (key && seen.has('s:' + key)) r.remove(); else seen.add('s:' + key);
 });
 }
 async function init() {
 dedupe();
 let t = 0;
 new MutationObserver(() => { clearTimeout(t); t = setTimeout(dedupe, 50); })
 .observe(document.body, { childList: true, subtree: true });
 const css = document.createElement('style');
 css.textContent = `
 #admin,#today{padding:22px 5%;min-height:65vh;max-width:560px;margin:0 auto}
 #dayPick{width:100%;box-sizing:border-box;padding:10px;border-radius:14px;border:1px solid #8884;font:inherit;margin-bottom:8px}
 .req{display:grid;gap:6px;background:var(--card);border-radius:18px;padding:16px;box-shadow:0 6px 20px #12343b14;overflow-wrap:anywhere}
 .req small{color:var(--mut)}.req a{color:var(--main);font-weight:bold}.req a.req-wa{color:#1fae54}
 .req-head{display:flex;justify-content:space-between;align-items:center;gap:10px}
 .req-act{display:flex;gap:10px;margin-top:6px}
 .req-act button{flex:1;border:0;border-radius:30px;padding:10px;font:inherit;color:#fff;cursor:pointer}
 .req-act .ok{background:#1fae54}.req-act .no{background:#e5484d}.req-act button:disabled{opacity:.5}`;
 document.head.appendChild(css);
 const original = window.show;
 window.show = page => {
 original(page);
 ['admin', 'today'].forEach(id => {
 const li = document.querySelector('#tabbar li[data-t="' + id + '"]');
 if (li) li.classList.toggle('on', page === id);
 if (li && page === id) document.querySelector('#tabbar li[data-t="home"]').classList.remove('on');
 });
 if (page === 'admin') load();
 if (page === 'today') loadToday();
 };
 if (!window.care || !await window.care.ready()) return;
 const [app, a, f] = await Promise.all(['app', 'auth', 'firestore']
 .map(name => import(`${URL_BASE}firebase-${name}.js`)));
 const project = app.getApp();
 fs = f;
 db = f.getFirestore(project);
 a.onAuthStateChanged(a.getAuth(project), async user => {
 if (!user) return removeTabs();
 const mine = ADMINS.includes(String(user.email || '').toLowerCase());
 try { await readAll(); addTabs(); }
 catch (e) { // a normal client: the rules refuse. The brother's own accounts still get the tab, with the reason shown.
 if (mine) addTabs(); else removeTabs();
 }
 });
 }
 // after nav.js built the tab bar, and after database.js (a module) ran
 if (document.readyState === 'complete') init();
 else addEventListener('load', init);
})();