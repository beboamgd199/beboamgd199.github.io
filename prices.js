/* prices.js - prices the brother sets himself.
 Everyone: reads the prices (Firestore settings/prices) and shows them on the cards.
 Admin only: a "\u062a\u0639\u062f\u064a\u0644 \u0627\u0644\u0623\u0633\u0639\u0627\u0631" row in settings opens a page where he types the prices. */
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
 const CATS = [['massage', '\u0645\u0633\u0627\u062c'], ['physio', '\u0639\u0644\u0627\u062c \u0637\u0628\u064a\u0639\u064a'], ['wet', '\u062d\u062c\u0627\u0645\u0629 \u0631\u0637\u0628\u0629'], ['dry', '\u062d\u062c\u0627\u0645\u0629 \u062c\u0627\u0641\u0629']];
 const BODY = [['back', '\u0638\u0647\u0631'], ['arm', '\u062f\u0631\u0627\u0639'], ['leg', '\u0631\u062c\u0644'], ['full', '\u0641\u0648\u0644 \u0628\u0648\u062f\u064a']];
 let fs, db, a, auth;
 const digits = t => String(t == null ? '' : t).replace(/[\u0660-\u0669]/g, c => c.charCodeAt(0) - 1632).replace(/[^\d]/g, '');
 // put the prices on the site and redraw the cards that are on screen
 function apply(prices) {
 Object.keys(prices).forEach(id => { PRICES[id] = prices[id] ? String(prices[id]) : ''; });
 const tab = document.querySelector('.tab.on');
 if (tab && window.showTab) window.showTab(tab.dataset.tab);
 }
 async function readPrices() {
 const snap = await fs.getDoc(fs.doc(db, 'settings', 'prices'));
 return snap.exists() ? snap.data() : {};
 }
 function groups() {
 const g = CATS.map(([id, name]) => [name, BODY.map(([p, pn]) => [id + '-' + p, '\u062c\u0644\u0633\u0629 ' + name + ' ' + pn])]);
 g.push(['\u0627\u0644\u062a\u0645\u0631\u064a\u0636', SERVICES.nursing.map(s => [s.id, s.name])]);
 return g;
 }
 function addPage(current) {
 if ($('prices')) return;
 const page = el('section', '', 'page');
 page.id = 'prices';
 page.hidden = true;
 const back = el('button', '\u2192 \u0631\u062c\u0648\u0639', 'back');
 back.type = 'button';
 back.onclick = () => window.show('settings');
 page.append(back, el('h2', '\u0627\u0644\u0623\u0633\u0639\u0627\u0631 (\u0628\u0627\u0644\u062c\u0646\u064a\u0647)'));
 const inputs = {};
 groups().forEach(([title, items]) => {
 page.append(el('h3', title));
 const box = el('div', '', 'olist');
 items.forEach(([id, name]) => {
 const row = el('label', '', 'prow');
 const inp = el('input');
 inp.type = 'text';
 inp.inputMode = 'numeric';
 inp.maxLength = 6;
 inp.placeholder = '\u2014';
 inp.value = current[id] || '';
 inp.dir = 'ltr';
 inputs[id] = inp;
 row.append(el('span', name), inp);
 box.append(row);
 });
 page.append(box);
 });
 const save = el('button', '\u062d\u0641\u0638 \u0627\u0644\u0623\u0633\u0639\u0627\u0631', 'psave');
 save.type = 'button';
 const msg = el('p', '', 'note');
 save.onclick = async () => {
 const out = {};
 Object.keys(inputs).forEach(id => {
 const n = digits(inputs[id].value);
 out[id] = n && Number(n) <= 100000 ? Number(n) : '';
 });
 save.disabled = true;
 msg.textContent = '\u0628\u0646\u062d\u0641\u0638...';
 try {
 await fs.setDoc(fs.doc(db, 'settings', 'prices'), out);
 apply(out);
 Object.keys(inputs).forEach(id => { inputs[id].value = out[id] || ''; });
 msg.textContent = '\u0627\u062a\u062d\u0641\u0638\u062a \u2713';
 } catch (e) {
 console.error(e);
 msg.textContent = '\u0627\u0644\u062d\u0641\u0638 \u0645\u0627 \u0627\u062a\u062d\u0641\u0638\u0634. \u0627\u062a\u0623\u0643\u062f \u0625\u0646\u0643 \u062f\u0627\u062e\u0644 \u0628\u062c\u0648\u062c\u0644 \u0648\u0625\u0646 \u0627\u0644\u0642\u0648\u0627\u0639\u062f (Rules) \u0645\u0646\u0634\u0648\u0631\u0629';
 }
 save.disabled = false;
 };
 page.append(save, msg);
 document.querySelector('main').append(page);
 }
 function addRow(current) {
 const list = document.querySelector('#settings .olist');
 if (!list || $('pricesRow')) return;
 const row = el('div', '', 'srow');
 row.id = 'pricesRow';
 const b = el('button', '\u062a\u0639\u062f\u064a\u0644 \u0627\u0644\u0623\u0633\u0639\u0627\u0631', 'mini');
 b.type = 'button';
 b.onclick = async () => {
 try { current = await readPrices(); } catch (e) { console.error(e); }
 const old = $('prices');
 if (old) old.remove();
 addPage(current);
 window.show('prices');
 };
 row.append(el('b', '\u0627\u0644\u0623\u0633\u0639\u0627\u0631'), b);
 list.append(row);
 }
 function removeAdmin() {
 ['pricesRow', 'prices'].forEach(id => { if ($(id)) $(id).remove(); });
 }
 async function init() {
 const css = document.createElement('style');
 css.textContent = `
 #prices{padding:22px 5%;min-height:65vh;max-width:560px;margin:0 auto}
 #prices h3{margin:18px 0 6px}
 .prow{display:flex;justify-content:space-between;align-items:center;gap:12px;background:var(--card);
 border-radius:14px;padding:10px 14px;box-shadow:0 6px 20px #12343b14}
 .prow input{width:96px;box-sizing:border-box;padding:8px;border-radius:10px;border:1px solid #8884;font:inherit;text-align:center}
 .psave{width:100%;margin-top:16px;border:0;border-radius:30px;padding:13px;font:inherit;color:#fff;background:var(--main);cursor:pointer}
 .psave:disabled{opacity:.5}`;
 document.head.appendChild(css);
 if (!window.care || !await window.care.ready()) return;
 const [app, au, f] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(`${URL_BASE}firebase-${n}.js`)));
 fs = f;
 a = au;
 db = f.getFirestore(app.getApp());
 auth = a.getAuth(app.getApp());
 let current = {};
 try { current = await readPrices(); apply(current); } catch (e) { console.error(e); }
 a.onAuthStateChanged(auth, user => {
 if (user && ADMINS.includes(String(user.email || '').toLowerCase())) addRow(current);
 else removeAdmin();
 });
 }
 if (document.readyState === 'complete') init();
 else addEventListener('load', init);
})();