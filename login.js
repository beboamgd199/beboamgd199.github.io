/* login.js - animated sign-in window: a white panel slides between "sign in" and "new account",
   with "Continue with Google" under the form. Needs database.js (window.care).
   Open it with openLogin(), or add the attribute data-login to any button.
   The text follows the page language: <html lang="en"> or dir="ltr" = English, anything else = Arabic. */
(function () {
 const T = {
 ar: { close: '\u0625\u063a\u0644\u0627\u0642', welcome: '\u0623\u0647\u0644\u0627\u064b \u0628\u064a\u0643', welcomeP: '\u0645\u0639\u0646\u062f\u0643\u0634 \u062d\u0633\u0627\u0628\u061f \u0627\u0639\u0645\u0644 \u062d\u0633\u0627\u0628 \u062c\u062f\u064a\u062f \u0641\u064a \u062b\u0648\u0627\u0646\u064a', newAcc: '\u062d\u0633\u0627\u0628 \u062c\u062f\u064a\u062f',
 back: '\u062d\u0645\u062f\u0644\u0644\u0647 \u0639\u0644\u0649 \u0627\u0644\u0633\u0644\u0627\u0645\u0629', backP: '\u0639\u0646\u062f\u0643 \u062d\u0633\u0627\u0628\u061f \u0627\u062f\u062e\u0644 \u0648\u0643\u0645\u0644 \u062d\u062c\u0632\u0643', signin: '\u062f\u062e\u0648\u0644', or: '\u0623\u0648',
 google: '\u0627\u0644\u0645\u062a\u0627\u0628\u0639\u0629 \u0628\u062d\u0633\u0627\u0628 \u062c\u0648\u062c\u0644', email: '\u0627\u0644\u0625\u064a\u0645\u064a\u0644', password: '\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631',
 loginTitle: '\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644', loginGo: '\u062f\u062e\u0648\u0644', loginSwap: '\u0645\u0639\u0646\u062f\u0643\u0634 \u062d\u0633\u0627\u0628\u061f \u0633\u062c\u0644 \u062f\u0644\u0648\u0642\u062a\u064a',
 signupTitle: '\u0625\u0646\u0634\u0627\u0621 \u062d\u0633\u0627\u0628', signupGo: '\u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u062d\u0633\u0627\u0628', signupSwap: '\u0639\u0646\u062f\u0643 \u062d\u0633\u0627\u0628\u061f \u0627\u062f\u062e\u0644', openBtn: '\u062a\u0633\u062c\u064a\u0644 \u062f\u062e\u0648\u0644',
 wrong: '\u0627\u0644\u0625\u064a\u0645\u064a\u0644 \u0623\u0648 \u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u063a\u0644\u0637', exists: '\u0627\u0644\u0625\u064a\u0645\u064a\u0644 \u062f\u0647 \u0645\u062a\u0633\u062c\u0644 \u0642\u0628\u0644 \u0643\u062f\u0647\u060c \u062c\u0631\u0628 \u062a\u062f\u062e\u0644 \u0628\u064a\u0647',
 weak: '\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u0644\u0627\u0632\u0645 \u062a\u0643\u0648\u0646 6 \u062d\u0631\u0648\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644', invalid: '\u0627\u062a\u0623\u0643\u062f \u0645\u0646 \u0643\u062a\u0627\u0628\u0629 \u0627\u0644\u0625\u064a\u0645\u064a\u0644',
 network: '\u0645\u0641\u064a\u0634 \u0627\u062a\u0635\u0627\u0644 \u0628\u0627\u0644\u0646\u062a', busy: '\u0645\u062d\u0627\u0648\u0644\u0627\u062a \u0643\u062a\u064a\u0631\u060c \u0627\u0633\u062a\u0646\u0649 \u0634\u0648\u064a\u0629 \u0648\u062c\u0631\u0628 \u062a\u0627\u0646\u064a',
 config: '\u0644\u0633\u0647 \u0627\u0644\u0645\u0648\u0642\u0639 \u0645\u0634 \u0645\u062a\u0648\u0635\u0644 \u0628\u0642\u0627\u0639\u062f\u0629 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a', googleFail: '\u0627\u0644\u062f\u062e\u0648\u0644 \u0628\u062c\u0648\u062c\u0644 \u0645\u0627 \u062a\u0645\u0634' },
 en: { close: 'Close', welcome: 'Welcome', welcomeP: 'No account yet? Create one in seconds', newAcc: 'New account',
 back: 'Welcome back', backP: 'Have an account? Sign in and continue your booking', signin: 'Sign in', or: 'or',
 google: 'Continue with Google', email: 'Email', password: 'Password',
 loginTitle: 'Sign in', loginGo: 'Sign in', loginSwap: 'No account? Sign up now',
 signupTitle: 'Create account', signupGo: 'Create account', signupSwap: 'Have an account? Sign in', openBtn: 'Sign in',
 wrong: 'Wrong email or password', exists: 'This email is already registered, try signing in',
 weak: 'Password must be at least 6 characters', invalid: 'Check the email address',
 network: 'No internet connection', busy: 'Too many attempts, wait a bit and try again',
 config: 'The site is not connected to the database yet', googleFail: 'Google sign-in failed' }
 };
 const t = k => T[/^en/i.test(document.documentElement.lang) || document.documentElement.dir === 'ltr' ? 'en' : 'ar'][k];
 let box = null, after = null, mode = 'login';
 const q = s => box.querySelector(s);
 const msg = text => { q('.amsg').textContent = text; };

 function addCss() {
 const s = document.createElement('style');
 s.textContent = ` #auth{position:fixed;inset:0;z-index:30;display:grid;place-items:center;padding:16px;background:#000a;backdrop-filter:blur(4px)}
 .acard{--w:68%;--shift:47.06%;--curve:120px;--edge:36px;position:relative;direction:ltr;width:min(760px,100%);
 height:min(540px,calc(100vh - 32px));border-radius:24px;overflow:hidden;
 background:linear-gradient(135deg,#2f6fe4,#14408f);box-shadow:0 30px 80px #0009;
 animation:apop .5s cubic-bezier(.2,1.2,.4,1)}
 .acard::before,.acard::after{content:'';position:absolute;border-radius:50%;background:#ffffff14;pointer-events:none}
 .acard::before{width:440px;height:440px;right:-140px;bottom:-210px}
 .acard::after{width:260px;height:260px;left:-80px;top:-90px}
 @keyframes apop{from{opacity:0;transform:scale(.92) translateY(24px)}}
 .panel{position:absolute;top:0;bottom:0;right:0;width:var(--w);background:var(--card,#fff);color:var(--text,#10213f);
 display:flex;align-items:center;overflow-y:auto;padding:0 var(--edge) 0 var(--curve);
 border-radius:55% 0 0 55% / 50% 0 0 50%;
 transition:transform .85s cubic-bezier(.7,0,.2,1),border-radius .85s cubic-bezier(.7,0,.2,1),padding .85s}
 .acard[data-m=signup] .panel{transform:translateX(calc(var(--shift) * -1));
 padding:0 var(--curve) 0 var(--edge);border-radius:0 55% 55% 0 / 0 50% 50% 0}
 .pform{width:100%;transition:opacity .25s}
 .pform.fade{opacity:0}
 .ptitle{margin:0 0 14px;font-size:24px;text-align:center}
 .aform{max-width:none;margin:0}
 .or{display:flex;align-items:center;gap:10px;color:var(--mut,#51627f);margin:14px 0}
 .or::before,.or::after{content:'';flex:1;height:1px;background:var(--line,#c9d8f4)}
 .gbtn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;padding:12px;
 border:1.5px solid var(--line,#c9d8f4);border-radius:30px;background:var(--card,#fff);color:var(--text,#10213f);font:inherit;cursor:pointer}
 .gbtn svg{width:20px;height:20px}
 .swap{all:unset;display:block;width:100%;text-align:center;margin-top:12px;color:var(--main,#1d5fd6);cursor:pointer}
 .side{position:absolute;top:0;bottom:0;width:calc(100% - var(--w));display:grid;align-content:center;
 justify-items:center;gap:12px;padding:0 24px;text-align:center;color:#fff;transition:opacity .5s}
 .sl{left:0}.sr{right:0}
 .acard[data-m=login] .sr,.acard[data-m=signup] .sl{opacity:0;pointer-events:none}
 .side h3{margin:0;font-size:26px}.side p{margin:0;opacity:.9}
 .ghost{border:2px solid #fff;background:transparent;color:#fff;border-radius:30px;padding:8px 24px;font:inherit;cursor:pointer}
 .aclose{position:absolute;top:12px;left:12px;z-index:3;width:34px;height:34px;border:0;border-radius:50%;
 background:#0007;color:#fff;font-size:16px;cursor:pointer}
 @media(max-width:640px){.acard{--w:90%;--shift:11.11%;--curve:54px;--edge:20px}.side{display:none}
 .panel{border-radius:40% 0 0 40% / 50% 0 0 50%}
 .acard[data-m=signup] .panel{border-radius:0 40% 40% 0 / 0 50% 50% 0}}
 #auth{font-family:inherit}#auth[hidden]{display:none !important}
 #auth form{display:flex;flex-direction:column;gap:12px}
 #auth input{width:100%;padding:13px;border:1.5px solid var(--line,#c9d8f4);border-radius:14px;font:inherit;
 background:var(--card,#fff);color:var(--text,#10213f)}
 #auth .main-btn{width:100%;padding:14px;border:0;border-radius:30px;background:var(--main,#1d5fd6);color:#fff;font:inherit;font-size:17px;cursor:pointer}
 #auth .main-btn:disabled{opacity:.6}
 #auth .note{margin:0;min-height:1.2em;text-align:center;color:var(--mut,#51627f);font-size:14px}
 #auth .pform{color:var(--text,#10213f)}
 .acard:lang(en){}
`;
 document.head.appendChild(s);
 }
 function texts() {
 const dir = document.documentElement.dir || 'rtl';
 box.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
 box.querySelectorAll('.side,.pform').forEach(e => { e.dir = dir; });
 q('.aclose').setAttribute('aria-label', t('close'));
 q('input[name=email]').placeholder = t('email');
 q('input[name=password]').placeholder = t('password');
 }
 function paint() {
 q('.ptitle').textContent = t(mode + 'Title');
 q('.go').textContent = t(mode + 'Go');
 q('.swap').textContent = t(mode + 'Swap');
 q('input[name=password]').autocomplete = mode === 'login' ? 'current-password' : 'new-password';
 msg('');
 q('.pform').classList.remove('fade');
 }
 function setMode(m, instant) {
 mode = m;
 q('.acard').dataset.m = m;
 if (instant) return paint();
 q('.pform').classList.add('fade');
 setTimeout(paint, 300);
 }
 function close() { if (box) box.hidden = true; after = null; }
 function done() { const cb = after; close(); if (cb) cb(); }

 function build() {
 addCss();
 box = document.createElement('div');
 box.id = 'auth';
 box.hidden = true;
 box.setAttribute('role', 'dialog');
 box.setAttribute('aria-modal', 'true');
 box.innerHTML =
 '<div class="acard" data-m="login"><button class="aclose" type="button">&#10005;</button>' +
 '<div class="side sl"><h3 data-t="welcome"></h3><p data-t="welcomeP"></p>' +
 '<button class="ghost" type="button" data-m="signup" data-t="newAcc"></button></div>' +
 '<div class="side sr"><h3 data-t="back"></h3><p data-t="backP"></p>' +
 '<button class="ghost" type="button" data-m="login" data-t="signin"></button></div>' +
 '<div class="panel"><div class="pform"><h3 class="ptitle"></h3>' +
 '<form class="aform"><input name="email" type="email" autocomplete="email" required>' +
 '<input name="password" type="password" minlength="6" required>' +
 '<button class="main-btn go"></button><p class="note amsg"></p></form>' +
 '<div class="or"><span data-t="or"></span></div>' +
 '<button class="gbtn" type="button"><svg viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg><span data-t="google"></span></button>' +
 '<button class="swap" type="button"></button></div></div></div>';
 document.body.appendChild(box);
 q('.aclose').onclick = close;
 box.addEventListener('mousedown', e => { if (e.target === box) close(); });
 addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) close(); });
 box.querySelectorAll('button[data-m]').forEach(b => { b.onclick = () => setMode(b.dataset.m); });
 q('.swap').onclick = () => setMode(mode === 'login' ? 'signup' : 'login');
 q('.gbtn').onclick = async () => {
 msg('');
 if (window.care) await window.care.google();
 if (window.care && window.care.user()) done(); else msg(t('googleFail'));
 };
 q('.aform').onsubmit = async ev => {
 ev.preventDefault();
 const f = ev.target, go = q('.go');
 msg('');
 go.disabled = true;
 const r = window.care && window.care.email
 ? await window.care.email(f.elements.email.value.trim(), f.elements.password.value, mode) : 'config';
 go.disabled = false;
 if (!r) return done();
 msg(t(T.ar[r] ? r : 'invalid'));
 };
 }
 function open(afterLogin, startMode) {
 if (!box) build();
 after = afterLogin || null;
 q('.aform').reset();
 texts();
 setMode(startMode || 'login', true);
 box.hidden = false;
 setTimeout(() => q('input').focus(), 500);
 }
 window.openLogin = open;

 function hook() { if (window.care) window.care.login = open; }
 function init() {
 hook();
 document.addEventListener('click', e => {
 const b = e.target.closest && e.target.closest('[data-login]');
 if (b) { e.preventDefault(); open(null); }
 });
 // booking page (if the old inline login forms are there): one button opens this window instead
 const lg = document.getElementById('login'), confirm = document.getElementById('confirm');
 if (lg && confirm) {
 ['google', 'emailForm'].forEach(id => { const e = document.getElementById(id); if (e) e.hidden = true; });
 const b = document.createElement('button');
 b.type = 'button';
 b.className = 'main-btn';
 b.textContent = t('openBtn');
 b.style.cssText = 'width:100%;padding:14px;border:0;border-radius:30px;background:var(--main,#1d5fd6);color:#fff;font:inherit;font-size:17px;cursor:pointer';
 b.onclick = () => open(() => confirm.click());
 lg.appendChild(b);
 }
 }
 hook();
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
 else init();
})();
