/* services.js - services the brother adds himself (name, price, picture).
 Everyone: the added services show as cards in their section and can be booked.
 Admin only: a "\u0625\u062f\u0627\u0631\u0629 \u0627\u0644\u062e\u062f\u0645\u0627\u062a" row in settings opens the page to add / edit / delete them. */
(function () {
 const $ = id => document.getElementById(id);
 const el = (tag, text, cls) => {
 const e = document.createElement(tag);
 if (text) e.textContent = text;
 if (cls) e.className = cls;
 return e;
 };
 const URL_BASE = 'https://www.gstatic.com/firebasejs/10.12.2/';
 const ADMINS = ['beboamgd199@gmail.com', 'amgdavraim74@gmail.com'];
 const SECTIONS = { physio: '\u0639\u0644\u0627\u062c \u0637\u0628\u064a\u0639\u064a \u0648\u0645\u0633\u0627\u062c \u0648\u062d\u062c\u0627\u0645\u0629', nursing: '\u0627\u0644\u062a\u0645\u0631\u064a\u0636' };
 let fs, db, services = [], hidden = [];
 const BASE = { // the site's own cards, in the order they appear
 physio: () => [['massage', '\u0645\u0633\u0627\u062c'], ['physio', '\u0639\u0644\u0627\u062c \u0637\u0628\u064a\u0639\u064a'], ['wet', '\u062d\u062c\u0627\u0645\u0629 \u0631\u0637\u0628\u0629'], ['dry', '\u062d\u062c\u0627\u0645\u0629 \u062c\u0627\u0641\u0629']],
 nursing: () => SERVICES.nursing.map(x => [x.id, x.name])
 };
 const PARTS = [['back', '\u0638\u0647\u0631', '\ud83e\uddcd'], ['arm', '\u062f\u0631\u0627\u0639', '\ud83d\udcaa'], ['leg', '\u0631\u062c\u0644', '\ud83e\uddb5'], ['full', '\u0641\u0648\u0644 \u0628\u0648\u062f\u064a', '\ud83e\uddd8']];
 const partsOf = s => (s.parts && typeof s.parts === 'object') ? PARTS.filter(p => p[0] in s.parts) : [];
 const digits = t => String(t == null ? '' : t).replace(/[\u0660-\u0669]/g, c => c.charCodeAt(0) - 1632).replace(/[^\d]/g, '');
 // ----- what the clients see -----
 function card(name, icon, image, price, button, onClick) {
 const box = el('div', '', 'tile');
 const brand = el('div', '', 'brandline');
 brand.append(el('i', '+'), el('span', '\u0631\u0639\u0627\u064a\u0629'));
 const pic = el('div', icon, 'pic');
 if (image) {
 const img = new Image();
 img.alt = '';
 img.onload = () => pic.replaceChildren(img);
 img.src = image;
 }
 box.append(brand, pic, el('strong', name));
 if (price) box.append(el('small', price));
 const b = el('button', button);
 b.type = 'button';
 box.append(b);
 box.onclick = onClick;
 return box;
 }
 function openParts(s) {
 document.getElementById('packTitle').textContent = s.name;
 document.getElementById('packList').className = 'tiles';
 document.getElementById('packList').replaceChildren(...partsOf(s).map(([p, label, icon]) => {
 const id = s.key + '-' + p, name = '\u062c\u0644\u0633\u0629 ' + s.name + ' ' + label;
 return card(name, icon, s.image, priceText(id), '\u0627\u062d\u062c\u0632', () => book(name, id));
 }));
 window.show('packages');
 }
 function tile(s) {
 const parts = partsOf(s).length > 0;
 return card(s.name, '\ud83e\ude7a', s.image, parts ? '' : priceText(s.key), parts ? '\u0627\u062e\u062a\u0627\u0631' : '\u0627\u062d\u062c\u0632',
 () => parts ? openParts(s) : book(s.name, s.key));
 }
 function redraw() {
 const tab = document.querySelector('.tab.on');
 if (tab && window.showTab) window.showTab(tab.dataset.tab);
 }
 function applyPrices() {
 services.forEach(s => {
 PRICES[s.key] = s.price === '' || s.price == null ? '' : String(s.price);
 partsOf(s).forEach(([p]) => { PRICES[s.key + '-' + p] = s.parts[p] === '' || s.parts[p] == null ? '' : String(s.parts[p]); });
 });
 }
 async function readAll() {
 const snap = await fs.getDocs(fs.collection(db, 'services'));
 services = snap.docs.map(d => ({ id: d.id, key: 'c_' + d.id, ...d.data() }))
 .sort((a, b) => (a.order || 0) - (b.order || 0));
 applyPrices();
 const h = await fs.getDoc(fs.doc(db, 'settings', 'hidden'));
 hidden = h.exists() ? h.data().ids || [] : [];
 }
 // ----- the picture: shrunk in the browser so it is small enough to keep in the database -----
 function shrink(file) {
 return new Promise((resolve, reject) => {
 const img = new Image(), url = URL.createObjectURL(file);
 img.onload = () => {
 const k = Math.min(1, 640 / Math.max(img.width, img.height));
 const c = document.createElement('canvas');
 c.width = Math.round(img.width * k);
 c.height = Math.round(img.height * k);
 const g = c.getContext('2d');
 g.fillStyle = '#fff';
 g.fillRect(0, 0, c.width, c.height);
 g.drawImage(img, 0, 0, c.width, c.height);
 URL.revokeObjectURL(url);
 let q = .8, d = c.toDataURL('image/jpeg', q);
 while (d.length > 250000 && q > .4) { q -= .1; d = c.toDataURL('image/jpeg', q); }
 resolve(d);
 };
 img.onerror = () => reject(new Error('image'));
 img.src = url;
 });
 }
 // ----- admin page -----
 function buildPage() {
 const old = $('svcs');
 if (old) old.remove();
 const page = el('section', '', 'page');
 page.id = 'svcs';
 page.hidden = true;
 const back = el('button', '\u2192 \u0631\u062c\u0648\u0639', 'back');
 back.type = 'button';
 back.onclick = () => window.show('settings');
 const title = el('h2', '\u0625\u0636\u0627\u0641\u0629 \u062e\u062f\u0645\u0629 \u062c\u062f\u064a\u062f\u0629');
 const form = el('div', '', 'olist');
 const name = el('input');
 name.placeholder = '\u0627\u0633\u0645 \u0627\u0644\u062e\u062f\u0645\u0629 (\u0645\u062b\u0627\u0644: \u0643\u0645\u0627\u062f\u0627\u062a)';
 name.maxLength = 60;
 const section = el('select');
 Object.keys(SECTIONS).forEach(k => { const o = el('option', SECTIONS[k]); o.value = k; section.append(o); });
 const price = el('input');
 price.placeholder = '\u0627\u0644\u0633\u0639\u0631 \u0628\u0627\u0644\u062c\u0646\u064a\u0647 (\u0627\u062e\u062a\u064a\u0627\u0631\u064a)';
 price.inputMode = 'numeric';
 price.maxLength = 6;
 price.dir = 'ltr';
 const hasParts = el('input');
 hasParts.type = 'checkbox';
 const partsLabel = el('label', '', 'svc-check');
 partsLabel.append(hasParts, el('span', ' \u0627\u0644\u062e\u062f\u0645\u0629 \u062f\u064a \u0644\u064a\u0647\u0627 \u0623\u062c\u0632\u0627\u0621 (\u0638\u0647\u0631\u060c \u062f\u0631\u0627\u0639\u060c \u0631\u062c\u0644\u060c \u0641\u0648\u0644 \u0628\u0648\u062f\u064a)'));
 const partsBox = el('div', '', 'svc-parts');
 partsBox.hidden = true;
 const partIn = {};
 PARTS.forEach(([p, label]) => {
 const row = el('label', '', 'prow');
 const on = el('input');
 on.type = 'checkbox';
 on.checked = true;
 const pr = el('input');
 pr.placeholder = '\u0627\u0644\u0633\u0639\u0631';
 pr.inputMode = 'numeric';
 pr.maxLength = 6;
 pr.dir = 'ltr';
 partIn[p] = { on, pr };
 const left = el('span');
 left.append(on, document.createTextNode(' ' + label));
 row.append(left, pr);
 partsBox.append(row);
 });
 hasParts.onchange = () => { partsBox.hidden = !hasParts.checked; price.hidden = hasParts.checked; };
 const file = el('input');
 file.type = 'file';
 file.accept = 'image/*';
 const preview = el('img');
 preview.className = 'svc-prev';
 preview.hidden = true;
 const picLabel = el('small', '\u0625\u0636\u0627\u0641\u0629 \u0635\u0648\u0631\u0629 (\u0627\u062e\u062a\u064a\u0627\u0631\u064a)');
 const save = el('button', '\u062d\u0641\u0638 \u0627\u0644\u062e\u062f\u0645\u0629', 'psave');
 save.type = 'button';
 const cancel = el('button', '\u0625\u0644\u063a\u0627\u0621 \u0627\u0644\u062a\u0639\u062f\u064a\u0644', 'svc-cancel');
 cancel.type = 'button';
 cancel.hidden = true;
 const msg = el('p', '', 'note');
 form.append(name, section, price, partsLabel, partsBox, picLabel, file, preview, save, cancel, msg);
 const list = el('div', '', 'olist');
 const basic = el('div', '', 'olist');
 page.append(back, title, form, el('h3', '\u0627\u0644\u062e\u062f\u0645\u0627\u062a \u0627\u0644\u0644\u064a \u0627\u062a\u0636\u0627\u0641\u062a'), list,
 el('h3', '\u062e\u062f\u0645\u0627\u062a \u0627\u0644\u0645\u0648\u0642\u0639 \u0627\u0644\u0623\u0633\u0627\u0633\u064a\u0629 (\u0625\u062e\u0641\u0627\u0621 / \u0625\u0638\u0647\u0627\u0631)'), basic);
 function drawBasic() {
 basic.replaceChildren(...['physio', 'nursing'].flatMap(tab => BASE[tab]().map(([id, nm]) => {
 const row = el('div', '', 'prow');
 const off = hidden.includes(id);
 const b = el('button', off ? '\u0625\u0638\u0647\u0627\u0631' : '\u0625\u062e\u0641\u0627\u0621', 'mini');
 b.type = 'button';
 b.onclick = async () => {
 if (!off && !confirm('\u062a\u062e\u0641\u064a "' + nm + '" \u0645\u0646 \u0627\u0644\u0645\u0648\u0642\u0639\u061f \u062a\u0642\u062f\u0631 \u062a\u0631\u062c\u0639\u0647\u0627 \u0628\u0639\u062f\u064a\u0646.')) return;
 const next = off ? hidden.filter(x => x !== id) : hidden.concat(id);
 try {
 await fs.setDoc(fs.doc(db, 'settings', 'hidden'), { ids: next });
 hidden = next;
 redraw();
 drawBasic();
 } catch (e) { console.error(e); alert('\u0627\u0644\u062a\u0639\u062f\u064a\u0644 \u0645\u0627 \u0627\u062a\u062d\u0641\u0638\u0634'); }
 };
 const label = el('span', nm + (off ? ' (\u0645\u062e\u0641\u064a\u0629)' : ''));
 if (off) label.style.opacity = '.55';
 row.append(label, b);
 return row;
 })));
 }
 drawBasic();
 document.querySelector('main').append(page);
 let editing = null, image = '';
 const reset = () => {
 editing = null; image = '';
 name.value = price.value = file.value = '';
 hasParts.checked = false;
 hasParts.onchange();
 PARTS.forEach(([p]) => { partIn[p].on.checked = true; partIn[p].pr.value = ''; });
 preview.hidden = true;
 title.textContent = '\u0625\u0636\u0627\u0641\u0629 \u062e\u062f\u0645\u0629 \u062c\u062f\u064a\u062f\u0629';
 cancel.hidden = true;
 };
 cancel.onclick = () => { reset(); msg.textContent = ''; };
 file.onchange = async () => {
 if (!file.files[0]) return;
 try {
 image = await shrink(file.files[0]);
 preview.src = image;
 preview.hidden = false;
 } catch (e) { msg.textContent = '\u0627\u0644\u0635\u0648\u0631\u0629 \u062f\u064a \u0645\u0627 \u0627\u062a\u0642\u0631\u062a\u0634\u060c \u062c\u0631\u0628 \u0635\u0648\u0631\u0629 \u062a\u0627\u0646\u064a\u0629'; }
 };
 save.onclick = async () => {
 const n = name.value.trim();
 if (!n) return (msg.textContent = '\u0627\u0643\u062a\u0628 \u0627\u0633\u0645 \u0627\u0644\u062e\u062f\u0645\u0629');
 const p = digits(price.value);
 const data = {
 name: n, section: section.value, price: p && Number(p) <= 100000 && !hasParts.checked ? Number(p) : '',
 image, order: editing ? editing.order || Date.now() : Date.now()
 };
 if (hasParts.checked) {
 data.parts = {};
 PARTS.forEach(([k]) => {
 if (!partIn[k].on.checked) return;
 const v = digits(partIn[k].pr.value);
 data.parts[k] = v && Number(v) <= 100000 ? Number(v) : '';
 });
 if (!Object.keys(data.parts).length) return (msg.textContent = '\u0627\u062e\u062a\u0627\u0631 \u062c\u0632\u0621 \u0648\u0627\u062d\u062f \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644');
 }
 save.disabled = true;
 msg.textContent = '\u0628\u0646\u062d\u0641\u0638...';
 try {
 if (editing) await fs.setDoc(fs.doc(db, 'services', editing.id), data);
 else await fs.addDoc(fs.collection(db, 'services'), data);
 await readAll();
 redraw();
 reset();
 draw();
 msg.textContent = '\u0627\u062a\u062d\u0641\u0638\u062a \u2713';
 } catch (e) {
 console.error(e);
 msg.textContent = '\u0627\u0644\u062d\u0641\u0638 \u0645\u0627 \u0627\u062a\u062d\u0641\u0638\u0634. \u0627\u062a\u0623\u0643\u062f \u0625\u0646\u0643 \u062f\u0627\u062e\u0644 \u0628\u062c\u0648\u062c\u0644 \u0648\u0625\u0646 \u0627\u0644\u0642\u0648\u0627\u0639\u062f (Rules) \u0645\u0646\u0634\u0648\u0631\u0629';
 }
 save.disabled = false;
 };
 function draw() {
 list.replaceChildren(...(services.length ? services.map(s => {
 const row = el('div', '', 'prow');
 const left = el('div', '', 'svc-row');
 if (s.image) { const t = el('img'); t.src = s.image; left.append(t); }
 const text = el('div');
 text.append(el('strong', s.name), el('br'),
 el('small', SECTIONS[s.section] + (partsOf(s).length ? ' - \u0628\u0623\u062c\u0632\u0627\u0621' : (s.price !== '' && s.price != null ? ' - ' + s.price + ' \u062c\u0646\u064a\u0647' : ''))));
 left.append(text);
 const act = el('div', '', 'svc-act');
 const edit = el('button', '\u062a\u0639\u062f\u064a\u0644', 'mini');
 edit.type = 'button';
 edit.onclick = () => {
 editing = s; image = s.image || '';
 name.value = s.name; section.value = s.section; price.value = s.price === '' ? '' : s.price;
 hasParts.checked = partsOf(s).length > 0;
 hasParts.onchange();
 PARTS.forEach(([k]) => {
 partIn[k].on.checked = !hasParts.checked || k in s.parts;
 partIn[k].pr.value = hasParts.checked && k in s.parts && s.parts[k] !== '' ? s.parts[k] : '';
 });
 preview.src = image; preview.hidden = !image;
 title.textContent = '\u062a\u0639\u062f\u064a\u0644: ' + s.name;
 cancel.hidden = false;
 scrollTo(0, 0);
 };
 const del = el('button', '\u062d\u0630\u0641', 'mini');
 del.type = 'button';
 del.onclick = async () => {
 if (!confirm('\u062a\u062d\u0630\u0641 \u0627\u0644\u062e\u062f\u0645\u0629 \u062f\u064a\u061f')) return;
 try { await fs.deleteDoc(fs.doc(db, 'services', s.id)); await readAll(); redraw(); draw(); }
 catch (e) { console.error(e); alert('\u0627\u0644\u062d\u0630\u0641 \u0645\u0627 \u0627\u062a\u0639\u0645\u0644\u0634'); }
 };
 act.append(edit, del);
 row.append(left, act);
 return row;
 }) : [el('p', '\u0645\u0641\u064a\u0634 \u062e\u062f\u0645\u0627\u062a \u0627\u062a\u0636\u0627\u0641\u062a \u0644\u0633\u0647', 'note')]));
 }
 draw();
 }
 function addRow() {
 const box = document.querySelector('#settings .olist');
 if (!box || $('svcRow')) return;
 const row = el('div', '', 'srow');
 row.id = 'svcRow';
 const b = el('button', '\u0625\u062f\u0627\u0631\u0629 \u0627\u0644\u062e\u062f\u0645\u0627\u062a', 'mini');
 b.type = 'button';
 b.onclick = async () => {
 try { await readAll(); } catch (e) { console.error(e); }
 buildPage();
 window.show('svcs');
 };
 row.append(el('b', '\u0627\u0644\u062e\u062f\u0645\u0627\u062a'), b);
 box.append(row);
 }
 function removeAdmin() {
 ['svcRow', 'svcs'].forEach(id => { if ($(id)) $(id).remove(); });
 }
 async function init() {
 const css = document.createElement('style');
 css.textContent = `
 #svcs{padding:22px 5%;min-height:65vh;max-width:560px;margin:0 auto}
 #svcs h3{margin:18px 0 6px}
 #svcs input:not([type=file]),#svcs select{width:100%;box-sizing:border-box;padding:12px;border-radius:14px;border:1px solid #8884;font:inherit}
 .svc-prev{width:140px;height:140px;object-fit:cover;border-radius:14px}
 .svc-row{display:flex;align-items:center;gap:10px}.svc-row img{width:52px;height:52px;object-fit:cover;border-radius:12px}
 .svc-act{display:flex;gap:6px}
 .svc-check{display:block;margin:6px 0}.svc-parts{display:grid;gap:8px}
 .svc-cancel{border:0;background:none;color:var(--mut);font:inherit;cursor:pointer;padding:8px}`;
 document.head.appendChild(css);
 // after the tiles script has built its own showTab: add the new cards under it
 const original = window.showTab;
 window.showTab = tab => {
 original(tab);
 // the site's own cards that the brother hid
 const base = BASE[tab] ? BASE[tab]() : [];
 Array.from($('list').children).forEach((card, i) => { if (base[i] && hidden.includes(base[i][0])) card.remove(); });
 services.filter(s => s.section === tab).forEach(s => $('list').append(tile(s)));
 };
 if (!window.care || !await window.care.ready()) return;
 const [app, au, f] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(`${URL_BASE}firebase-${n}.js`)));
 fs = f;
 db = f.getFirestore(app.getApp());
 try { await readAll(); redraw(); } catch (e) { console.error(e); }
 au.onAuthStateChanged(au.getAuth(app.getApp()), user => {
 if (user && ADMINS.includes(String(user.email || '').toLowerCase())) addRow();
 else removeAdmin();
 });
 }
 if (document.readyState === 'complete') init();
 else addEventListener('load', init);
})();