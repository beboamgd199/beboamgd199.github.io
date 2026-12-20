/* theme.js - occasion looks (Christmas / New Year, Ramadan) chosen by the admin.
 Everyone: reads settings/theme and dresses the site (colours, falling snow or stars, greeting bar).
 Admin: a "\u0634\u0643\u0644 \u0627\u0644\u0645\u0648\u0642\u0639" row in settings: pick the look and write the greeting text. */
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
 const LOOKS = { none: '\u0639\u0627\u062f\u064a', christmas: '\u0643\u0631\u064a\u0633\u0645\u0627\u0633 \u0648\u0631\u0623\u0633 \u0627\u0644\u0633\u0646\u0629 \ud83c\udf84', ramadan: '\u0631\u0645\u0636\u0627\u0646 \ud83c\udf19' };
 let fs, db, current = { name: 'none', message: '' };
 const U = x => 'url("data:image/svg+xml,' + encodeURIComponent(x) + '")';
 const SV = (w, h, body) => '<svg xmlns="http://www.w3.org/2000/svg" width="' + (w >= 54 ? 36 : w) + '" height="' + (w >= 54 ? 36 : h) + '" viewBox="0 0 ' + w + ' ' + h + '">' + body + '</svg>';
 const flip = (w, h, fx, fy, body) => SV(w, h, '<g transform="translate(' + (fx ? w : 0) + ' ' + (fy ? h : 0) + ') scale(' + (fx ? -1 : 1) + ' ' + (fy ? -1 : 1) + ')">' + body + '</g>');
 // christmas: scroll corners, frost sprigs, diamonds, snowflake
 const XC = '#a9c8ee';
 const xScroll = '<g fill="none" stroke="' + XC + '" stroke-width="1.4" stroke-linecap="round"><path d="M3 44V16Q3 3 16 3H44"/><path d="M9 44V22Q9 9 22 9Q31 9 31 17Q31 23 25 23"/><circle cx="25" cy="17" r="1.3" fill="' + XC + '"/></g>';
 const xSprig = '<g fill="none" stroke="#e8f3ff" stroke-width="1.3" stroke-linecap="round" opacity=".85"><path d="M6 54L40 20"/><path d="M14 46l-2-9M20 40l-2-9M26 34l-1-9M32 28l0-8M14 46l9 1M20 40l9 1M26 34l8 1M10 50l8 2"/></g>';
 const xTop = [[0,0],[1,0]].map(p => U(flip(56, 56, p[0], 0, xScroll)));
 const xBot = [[0,1],[1,1]].map(p => U(flip(56, 56, p[0], 1, xScroll + xSprig)));
 const dia = c => U(SV(10, 10, '<path d="M5 0L10 5 5 10 0 5z" fill="' + c + '"/>'));
 const snow = U(SV(34, 34, '<g stroke="#dcecff" stroke-width="1.6" stroke-linecap="round" fill="none"><path d="M17 3V31M5 10L29 24M5 24L29 10"/><path d="M13 5L17 9 21 5M13 29L17 25 21 29M3 14L8 14 6 9M31 14L26 14 28 9M3 20L8 20 6 25M31 20L26 20 28 25"/></g>'));
 // ramadan: lattice corners, hanging lantern, star medallion, ogee arch
 const RC = '#c9a24a';
 const rLat = '<g fill="none" stroke="' + RC + '" stroke-width="1.1"><rect x="4" y="4" width="40" height="40"/><rect x="4" y="4" width="40" height="40" transform="rotate(45 24 24)"/><rect x="14" y="14" width="20" height="20"/><rect x="14" y="14" width="20" height="20" transform="rotate(45 24 24)"/><path d="M4 4L44 44M44 4L4 44" stroke-opacity=".5"/><path d="M2 2H50M2 2V50" stroke-width="2"/></g>';
 const rTop = [[0,0],[1,0]].map(p => U(flip(54, 54, p[0], 0, rLat)));
 const rBot = [[0,1],[1,1]].map(p => U(flip(54, 54, p[0], 1, rLat)));
 const rLamp = U(SV(26, 70, '<path d="M13 0V16" stroke="' + RC + '" stroke-dasharray="1.5 2.5"/><path d="M8 18h10l-1 3H9z" fill="#e9b73f"/><path d="M6 21h14l3 24H3z" fill="#e9b73f"/><path d="M9 42V28q4-6 8 0v14z" fill="#fff0a8"/><path d="M5 45h16l-3 7H8z" fill="#e9b73f"/></svg>'.replace('</svg>', '')));
 const rStar = U(SV(32, 70, '<path d="M16 0V20" stroke="' + RC + '" stroke-dasharray="1.5 2.5"/><g fill="none" stroke="' + RC + '" stroke-width="1.6"><rect x="6" y="24" width="20" height="20"/><rect x="6" y="24" width="20" height="20" transform="rotate(45 16 34)"/><circle cx="16" cy="34" r="4"/></g>'));
 const OGEE = 'M0 100V46Q0 32 13 26Q28 19 38 9Q45 2 50 0Q55 2 62 9Q72 19 87 26Q100 32 100 46V100Z';
 const ogeeMask = U('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="' + OGEE + '"/></svg>');
 const ogeeLine = U('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="' + OGEE + '" fill="none" stroke="#c9a24a" stroke-width="2.2" vector-effect="non-scaling-stroke"/></svg>');
 const CSS = `
 html[data-occasion=ramadan]{--main:#e8b43a;--bg:#080f2a;--card:#0d1738;--text:#fff;--mut:#c9c3a4;--soft:#0b1430;--line:#b8923a;--foot:#060b1f;color-scheme:dark}
 html[data-occasion=christmas]{--main:#3b82e6;--bg:#071433;--card:#0c1d45;--text:#fff;--mut:#a9bcdc;--soft:#0a1838;--line:#8fb6e8;--foot:#050d24;color-scheme:dark}
 html[data-occasion] body{background:var(--bg)}
 html[data-occasion=ramadan] body{background:var(--bg) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='46' height='46'%3E%3Cpath d='M23 3l5 11 12-5-5 12 11 5-11 5 5 12-12-5-5 11-5-11-12 5 5-12-11-5 11-5-5-12 12 5z' fill='none' stroke='%23d9a93a' stroke-opacity='.16'/%3E%3C/svg%3E")}
 html[data-occasion=christmas] .tile{position:relative;border:1.5px solid ${XC};border-radius:12px;padding:22px 18px 24px;background:#1c3865;box-shadow:0 0 16px #6aa8ff33,0 8px 22px #0007}
 html[data-occasion=christmas] .tile::before{content:'';position:absolute;inset:6px;border:1px solid #a9c8ee77;border-radius:8px;pointer-events:none;
 background:${xTop[0]} left top no-repeat,${xTop[1]} right top no-repeat,${xBot[0]} left bottom no-repeat,${xBot[1]} right bottom no-repeat,${dia('#a9c8ee')} center -5px no-repeat,${dia('#a9c8ee')} center calc(100% + 5px) no-repeat,${dia('#a9c8ee')} -5px center no-repeat,${dia('#a9c8ee')} calc(100% + 5px) center no-repeat}
 html[data-occasion=christmas] .tile::after{content:'';position:absolute;left:14px;bottom:62px;width:30px;height:30px;background:${snow} center/contain no-repeat;opacity:.9;pointer-events:none}
 html[data-occasion=christmas] .tile>*,html[data-occasion=ramadan] .tile>*{position:relative;z-index:1}
 html[data-occasion=christmas] .tile .pic{border:2px solid #c3dbf7;border-radius:18px;box-shadow:0 0 10px #8fb6e855}
 html[data-occasion=ramadan] .tile{position:relative;border:1.5px solid ${RC};border-radius:10px;padding:26px 18px 24px;background:#0d1736;box-shadow:0 8px 22px #0008}
 html[data-occasion=ramadan] .tile::before{content:'';position:absolute;inset:6px;border:1px solid #c9a24a88;border-radius:6px;pointer-events:none;
 background:${rTop[0]} left top no-repeat,${rTop[1]} right top no-repeat,${rBot[0]} left bottom no-repeat,${rBot[1]} right bottom no-repeat,${dia('#c9a24a')} center -5px no-repeat,${dia('#c9a24a')} center calc(100% + 5px) no-repeat,${dia('#c9a24a')} -5px center no-repeat,${dia('#c9a24a')} calc(100% + 5px) center no-repeat}
 html[data-occasion=ramadan] .tile::after{content:'';position:absolute;inset:6px;pointer-events:none;
 background:${rLamp} left 6px bottom 58px/15px 42px no-repeat,${rStar} right 4px bottom 58px/18px 42px no-repeat}
 html[data-occasion=ramadan] .tile .pic{background:none;border:0;border-radius:0;position:relative;overflow:visible}
 html[data-occasion=ramadan] .tile .pic img,html[data-occasion=ramadan] .tile .pic>*{-webkit-mask:${ogeeMask} 0 0/100% 100% no-repeat;mask:${ogeeMask} 0 0/100% 100% no-repeat}
 html[data-occasion=ramadan] .tile .pic::after{content:'';position:absolute;inset:0;background:${ogeeLine} 0 0/100% 100% no-repeat;pointer-events:none}
 html[data-occasion=ramadan] .tile strong{color:#fff}
 html[data-occasion=ramadan] .tile button,html[data-occasion=ramadan] .main-btn,html[data-occasion=ramadan] .card button,html[data-occasion=ramadan] .plan button,html[data-occasion=ramadan] .bar button#signin{background:linear-gradient(#e6b448,#c8932a);color:#fff;border:1.5px solid #e9c36a;box-shadow:0 3px 10px #0006,inset 0 1px 0 #fff5}
 html[data-occasion=ramadan] .tab.on,html[data-occasion=ramadan] .langs button.on{background:linear-gradient(#f6d77c,#d9a22e);color:#2a1c00}
 html[data-occasion=christmas] .tile button,html[data-occasion=christmas] .main-btn,html[data-occasion=christmas] .card button,html[data-occasion=christmas] .plan button,html[data-occasion=christmas] .bar button#signin{background:linear-gradient(#4a8cf0,#1d4fa8);color:#fff;border:2px solid #b9d3f3;box-shadow:0 3px 12px #4a8cff66,inset 0 2px 0 #fff6}
 html[data-occasion=christmas] .tab.on,html[data-occasion=christmas] .langs button.on{background:linear-gradient(#6fb0ff,#2a62c9);color:#fff}
 #occBanner{position:relative;z-index:6;height:62px;overflow:hidden;direction:ltr;border-bottom:1px solid #c9a24a88;background:linear-gradient(#050b22,#0c1738)}
 html[data-occasion=christmas] #occBanner{border-bottom-color:#9fc4f088;background:linear-gradient(#040b20,#0b1c45)}
 html[data-occasion] #pwa-bar{top:70px!important}
 #occBanner .t{position:absolute;left:0;right:0;top:20px;text-align:center;font-weight:bold;font-size:20px;direction:rtl;color:#f3d37a;text-shadow:0 0 10px #d9a93a88}
 html[data-occasion=christmas] #occBanner .t{color:#eaf3ff;text-shadow:0 0 10px #6aa8ff99;font-family:Georgia,serif;font-style:italic;font-size:22px}
 #occBanner .h{position:absolute;top:0;transform-origin:50% 0;animation:occSway 6s ease-in-out infinite alternate}
 #occBanner .h svg{display:block;overflow:visible}
 @keyframes occSway{from{transform:rotate(-2.2deg)}to{transform:rotate(2.2deg)}}
 #occBanner .bulb{position:absolute;width:9px;height:12px;border-radius:50%;margin-left:-4px;animation:occGlow 3s ease-in-out infinite alternate}
 @keyframes occGlow{from{opacity:.55}to{opacity:1}}
 #occFx{position:fixed;inset:0;z-index:3;pointer-events:none;overflow:hidden}
 #occFx i{position:absolute;top:-8vh;font-style:normal;opacity:.85;animation:occFall linear infinite}
 @keyframes occFall{to{transform:translateY(112vh) translateX(var(--dx,0))}}
 html[data-occasion=ramadan] #occFx i{top:auto;animation:occTwinkle ease-in-out infinite}
 @keyframes occTwinkle{0%,100%{opacity:.15;transform:scale(.7)}50%{opacity:.95;transform:scale(1.2)}}
 #occFx b{position:absolute;top:40px;font-size:34px;transform-origin:top center;animation:occSwing 3.4s ease-in-out infinite alternate}
 @keyframes occSwing{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
 @media (prefers-reduced-motion:reduce){#occFx{display:none}#occBanner .h,#occBanner .bulb{animation:none}}
 #themePage{padding:22px 5%;min-height:65vh;max-width:560px;margin:0 auto}
 #themePage select,#themePage input{width:100%;box-sizing:border-box;padding:12px;border-radius:14px;border:1px solid #8884;font:inherit;margin-top:6px}
 #themePage .psave{width:100%;margin-top:16px;border:0;border-radius:30px;padding:13px;font:inherit;color:#fff;background:var(--main);cursor:pointer}`;
 function fx(name) {
 const old = $('occFx');
 if (old) old.remove();
 if (name === 'none') return;
 const box = el('div');
 box.id = 'occFx';
 box.setAttribute('aria-hidden', 'true');
 const n = name === 'christmas' ? 26 : 18;
 for (let i = 0; i < n; i++) {
 const p = el('i', name === 'christmas' ? '\u2744' : (i % 3 ? '\u2726' : '\u2727'));
 p.style.left = (Math.random() * 100) + 'vw';
 p.style.fontSize = (10 + Math.random() * 16) + 'px';
 p.style.animationDuration = (name === 'christmas' ? 7 + Math.random() * 9 : 2.5 + Math.random() * 4) + 's';
 p.style.animationDelay = (-Math.random() * 12) + 's';
 p.style.setProperty('--dx', ((Math.random() * 60) - 30) + 'px');
 p.style.color = name === 'christmas' ? '#9ec9ff' : '#d4a72c';
 if (name === 'ramadan') p.style.top = (Math.random() * 90) + 'vh';
 box.append(p);
 }
 document.body.append(box);
 }
 function banner(name, message) {
 const old = $('occBanner');
 if (old) old.remove();
 if (name === 'none') return;
 const xm = name === 'christmas';
 const b = el('div');
 b.id = 'occBanner';
 let h = '';
 const G = '#e9b73f';
 if (xm) {
 h += '<svg width="100%" height="26" viewBox="0 0 100 26" preserveAspectRatio="none" style="position:absolute;left:0;top:0"><path d="M-2 4 Q12 18 25 8 T50 10 T75 8 T102 4" fill="none" stroke="#cfe5ff" stroke-opacity=".5" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>';
 const cols = ['#ffd54f', '#ff5252', '#69f0ae', '#6fb0ff', '#ff80ab'];
 for (let i = 0; i < 12; i++) {
 const x = 4 + i * 8.4, y = 8 + 6 * Math.sin(i * 0.8 + 0.6);
 h += '<i class="bulb" style="left:' + x + '%;top:' + y + 'px;background:' + cols[i % 5] + ';box-shadow:0 0 10px ' + cols[i % 5] + ';animation-delay:-' + (i * 0.6) + 's"></i>';
 }
 const flake = '<svg width="22" height="22" viewBox="-11 -11 22 22"><g stroke="#cfe5ff" stroke-width="1.6" stroke-linecap="round"><path d="M0-9V9M-8-4.5L8 4.5M-8 4.5L8-4.5"/></g></svg>';
 [[6, 18], [26, 30], [74, 30], [94, 18]].forEach(p => { h += '<div class="h" style="left:' + p[0] + '%;animation-delay:-' + p[0] / 10 + 's"><div style="width:1px;height:' + p[1] + 'px;background:#cfe5ff66;margin:0 auto"></div><div style="margin-left:-11px">' + flake + '</div></div>'; });
 } else {
 const lamp = '<svg width="24" height="44" viewBox="-12 0 24 44"><circle cy="3" r="2.5" fill="none" stroke="' + G + '" stroke-width="1.4"/><path d="M-6 6h12l-1 3h-10z" fill="' + G + '"/><path d="M-8 9h16l3 26h-22z" fill="' + G + '"/><path d="M-5 31v-15q2.5-5 5 0v15zM0 31v-15q2.5-5 5 0v15z" fill="#fff3b0"/><path d="M-9 35h18l-3 6h-12z" fill="' + G + '"/></svg>';
 const L = (x, len, d) => '<div class="h" style="left:' + x + '%;animation-delay:-' + d + 's"><div style="width:1px;height:' + len + 'px;background:' + G + '88;margin:0 auto"></div><div style="margin-left:-12px">' + lamp + '</div></div>';
 const moon = '<div class="h" style="left:50%"><svg width="26" height="26" viewBox="0 0 26 26" style="margin-left:-13px;margin-top:2px"><path d="M17 2A12 12 0 1 0 22 19 10 10 0 0 1 17 2z" fill="' + G + '"/></svg></div>';
 h += L(6, 0, 0) + L(24, 6, 2) + L(76, 6, 4) + L(94, 0, 1);
 }
 const t = el('div', message || (xm ? 'Happy New Year' : '\u0631\u0645\u0636\u0627\u0646 \u0643\u0631\u064a\u0645'));
 t.className = 't';
 b.innerHTML = h;
 b.append(t);
 document.body.prepend(b);
 }
 function apply(look) {
 current = { name: LOOKS[look.name] ? look.name : 'none', message: String(look.message || '').slice(0, 120) };
 if (current.name === 'none') delete document.documentElement.dataset.occasion;
 else document.documentElement.dataset.occasion = current.name;
 fx(current.name);
 banner(current.name, current.message);
 }
 // ----- admin -----
 function buildPage() {
 const old = $('themePage');
 if (old) old.remove();
 const page = el('section', '', 'page');
 page.id = 'themePage';
 page.hidden = true;
 const back = el('button', '\u2192 \u0631\u062c\u0648\u0639', 'back');
 back.type = 'button';
 back.onclick = () => window.show('settings');
 const sel = el('select');
 Object.keys(LOOKS).forEach(k => { const o = el('option', LOOKS[k]); o.value = k; sel.append(o); });
 sel.value = current.name;
 const msg = el('input');
 msg.maxLength = 120;
 msg.placeholder = '\u0633\u064a\u0628\u0647 \u0641\u0627\u0636\u064a = \u0631\u0645\u0636\u0627\u0646 \u0643\u0631\u064a\u0645 \u0623\u0648 Happy New Year';
 msg.value = current.message;
 const save = el('button', '\u062d\u0641\u0638', 'psave');
 save.type = 'button';
 const note = el('p', '', 'note');
 save.onclick = async () => {
 const look = { name: sel.value, message: msg.value.trim() };
 save.disabled = true;
 note.textContent = '\u0628\u0646\u062d\u0641\u0638...';
 try {
 await fs.setDoc(fs.doc(db, 'settings', 'theme'), look);
 apply(look);
 note.textContent = '\u0627\u062a\u062d\u0641\u0638\u062a \u2713 \u0648\u0627\u0644\u0639\u0645\u0644\u0627\u0621 \u0647\u064a\u0634\u0648\u0641\u0648\u0647\u0627 \u0628\u0639\u062f \u0645\u0627 \u064a\u062d\u062f\u0651\u062b\u0648\u0627 \u0627\u0644\u0635\u0641\u062d\u0629';
 } catch (e) {
 console.error(e);
 note.textContent = '\u0627\u0644\u062d\u0641\u0638 \u0645\u0627 \u0627\u062a\u062d\u0641\u0638\u0634. \u0627\u062a\u0623\u0643\u062f \u0625\u0646\u0643 \u062f\u0627\u062e\u0644 \u0628\u062c\u0648\u062c\u0644 \u0648\u0625\u0646 \u0627\u0644\u0642\u0648\u0627\u0639\u062f (Rules) \u0645\u0646\u0634\u0648\u0631\u0629 \u0648\u0625\u0646 \u0627\u0644\u062a\u0639\u062f\u064a\u0644 \u0645\u0634 \u0645\u0648\u0642\u0648\u0641';
 }
 save.disabled = false;
 };
 page.append(back, el('h2', '\u0634\u0643\u0644 \u0627\u0644\u0645\u0648\u0642\u0639'), el('small', '\u0627\u062e\u062a\u0627\u0631 \u0627\u0644\u0634\u0643\u0644'), sel,
 el('small', '\u0646\u0635 \u0627\u0644\u0634\u0631\u064a\u0637 (\u0644\u0648 \u0641\u0627\u0636\u064a \u0628\u064a\u0643\u062a\u0628 \u0627\u0644\u0646\u0635 \u0627\u0644\u0627\u0641\u062a\u0631\u0627\u0636\u064a)'), msg, save, note);
 document.querySelector('main').append(page);
 }
 function addRow() {
 const box = document.querySelector('#settings .olist');
 if (!box || $('themeRow')) return;
 const row = el('div', '', 'srow');
 row.id = 'themeRow';
 const b = el('button', '\u062a\u0639\u062f\u064a\u0644', 'mini');
 b.type = 'button';
 b.onclick = () => { buildPage(); window.show('themePage'); };
 row.append(el('b', '\u0634\u0643\u0644 \u0627\u0644\u0645\u0648\u0642\u0639'), b);
 box.append(row);
 }
 function removeAdmin() {
 ['themeRow', 'themePage'].forEach(id => { if ($(id)) $(id).remove(); });
 }
 async function init() {
 const css = document.createElement('style');
 css.textContent = CSS;
 document.head.appendChild(css);
 if (!window.care || !await window.care.ready()) return;
 const [app, au, f] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(`${URL_BASE}firebase-${n}.js`)));
 fs = f;
 db = f.getFirestore(app.getApp());
 try {
 const snap = await fs.getDoc(fs.doc(db, 'settings', 'theme'));
 if (snap.exists()) apply(snap.data());
 } catch (e) { console.error(e); }
 au.onAuthStateChanged(au.getAuth(app.getApp()), user => {
 if (user && ADMINS.includes(String(user.email || '').toLowerCase())) addRow();
 else removeAdmin();
 });
 }
 if (document.readyState === 'complete') init();
 else addEventListener('load', init);
})();