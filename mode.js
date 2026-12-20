/* light / dark switch - the choice is saved on this device */
(function () {
 const KEY = 'care-mode';
 const root = document.documentElement;
 let mode = 'light';
 try { if (localStorage.getItem(KEY) === 'dark') mode = 'dark'; } catch (e) {}
 root.dataset.mode = mode; // set early, so the page does not flash
 document.addEventListener('DOMContentLoaded', () => {
 const btn = document.createElement('button');
 btn.id = 'mode';
 btn.type = 'button';
 btn.setAttribute('role', 'switch');
 btn.setAttribute('aria-label',
 '\u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u0644\u064a\u0644\u064a');
 const paint = () => {
 const dark = root.dataset.mode === 'dark';
 btn.innerHTML = '<span>' + (dark ? '\u{1F319}' : '\u2600\ufe0f') + '</span>';
 btn.setAttribute('aria-checked', dark);
 const meta = document.querySelector('meta[name=theme-color]');
 if (meta) meta.content = dark ? '#000000' : '#1d5fd6';
 };
 btn.onclick = () => {
 root.dataset.mode = root.dataset.mode === 'dark' ? 'light' : 'dark';
 try { localStorage.setItem(KEY, root.dataset.mode); } catch (e) {}
 paint();
 };
 paint();
 const bar = document.querySelector('.bar');
 bar.insertBefore(btn, bar.querySelector('.wa'));
 });
})();