/* subscription.js - the owner's switch for his brother's editing powers.
 Owner (amgdavraim74): a row in settings "\u0635\u0644\u0627\u062d\u064a\u0627\u062a \u0627\u0644\u0623\u062e" with a button: turn the brother's admin powers on / off.
 Brother (beboamgd199) while it is off: a notice, and the Rules refuse price and service edits (bookings keep working).
 The real lock is in the Firestore Rules (settings/access), this file is only the button and the notice. */
(function () {
 const $ = id => document.getElementById(id);
 const el = (tag, text, cls) => {
 const e = document.createElement(tag);
 if (text) e.textContent = text;
 if (cls) e.className = cls;
 return e;
 };
 const URL_BASE = 'https://www.gstatic.com/firebasejs/10.12.2/';
 const OWNER = 'amgdavraim74@gmail.com', BROTHER = 'beboamgd199@gmail.com';
 let fs, db, active = true;
 const readState = async () => {
 const snap = await fs.getDoc(fs.doc(db, 'settings', 'access'));
 active = snap.exists() ? snap.data().active !== false : true; // no setting yet = on
 };
 function ownerRow() {
 const box = document.querySelector('#settings .olist');
 if (!box) return;
 let row = $('subRow');
 if (!row) {
 row = el('div', '', 'srow');
 row.id = 'subRow';
 box.append(row);
 }
 const state = el('small', active ? '\u062a\u0639\u062f\u064a\u0644 \u0627\u0644\u0623\u0633\u0639\u0627\u0631 \u0648\u0627\u0644\u062e\u062f\u0645\u0627\u062a: \u0634\u063a\u0627\u0644' : '\u062a\u0639\u062f\u064a\u0644 \u0627\u0644\u0623\u0633\u0639\u0627\u0631 \u0648\u0627\u0644\u062e\u062f\u0645\u0627\u062a: \u0645\u0648\u0642\u0648\u0641');
 state.style.cssText = 'display:block;color:' + (active ? '#1fae54' : '#e5484d');
 const left = el('div');
 left.append(el('b', '\u0635\u0644\u0627\u062d\u064a\u0627\u062a \u062d\u0633\u0627\u0628 \u0627\u0644\u0623\u062f\u0645\u0646 (\u0628\u064a\u0628\u0648 \u0623\u0645\u062c\u062f 199)'), state);
 const b = el('button', active ? '\u0625\u064a\u0642\u0627\u0641' : '\u062a\u0634\u063a\u064a\u0644', 'mini');
 b.type = 'button';
 b.onclick = async () => {
 const next = !active;
 if (!next && !confirm('\u062a\u0648\u0642\u0641 \u062a\u0639\u062f\u064a\u0644 \u0627\u0644\u0623\u0633\u0639\u0627\u0631 \u0648\u0627\u0644\u062e\u062f\u0645\u0627\u062a \u0644\u062d\u0633\u0627\u0628 \u0627\u0644\u0623\u062f\u0645\u0646 (\u0628\u064a\u0628\u0648 \u0623\u0645\u062c\u062f 199)\u061f \u0647\u064a\u0641\u0636\u0644 \u064a\u0642\u0628\u0644 \u0648\u064a\u0631\u0641\u0636 \u0627\u0644\u062d\u062c\u0648\u0632\u0627\u062a \u0639\u0627\u062f\u064a.')) return;
 b.disabled = true;
 try {
 await fs.setDoc(fs.doc(db, 'settings', 'access'), { active: next });
 active = next;
 } catch (e) { console.error(e); alert('\u0627\u0644\u062a\u0639\u062f\u064a\u0644 \u0645\u0627 \u0627\u062a\u062d\u0641\u0638\u0634'); }
 ownerRow();
 };
 row.replaceChildren(left, b);
 }
 function notice(show) {
 const old = $('subNote');
 if (old) old.remove();
 if (!show) return;
 const n = el('div', '\u062a\u0639\u062f\u064a\u0644 \u0627\u0644\u0623\u0633\u0639\u0627\u0631 \u0648\u0627\u0644\u062e\u062f\u0645\u0627\u062a \u0645\u062a\u0648\u0642\u0641 \u062f\u0644\u0648\u0642\u062a\u064a. \u0643\u0644\u0645 \u0627\u0644\u0645\u0633\u0624\u0648\u0644 \u0644\u062a\u062c\u062f\u064a\u062f \u0627\u0644\u0627\u0634\u062a\u0631\u0627\u0643.');
 n.id = 'subNote';
 n.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:20;background:#e5484d;color:#fff;text-align:center;padding:8px;font-size:14px';
 document.body.append(n);
 }
 function clear() {
 const r = $('subRow');
 if (r) r.remove();
 notice(false);
 }
 async function init() {
 if (!window.care || !await window.care.ready()) return;
 const [app, au, f] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(`${URL_BASE}firebase-${n}.js`)));
 fs = f;
 db = f.getFirestore(app.getApp());
 au.onAuthStateChanged(au.getAuth(app.getApp()), async user => {
 clear();
 const mail = user && String(user.email || '').toLowerCase();
 if (mail !== OWNER && mail !== BROTHER) return;
 try { await readState(); } catch (e) { console.error(e); return; }
 if (mail === OWNER) ownerRow();
 else notice(!active);
 });
 }
 if (document.readyState === 'complete') init();
 else addEventListener('load', init);
})();