/* hero.js - the home hero: the photo melting into the page, one accent colour. No grid lines, no big word.
 Needs hero.jpg next to index.html. */
(function () {
 const font = document.createElement('link');
 font.rel = 'stylesheet';
 font.href = 'https://fonts.googleapis.com/css2?family=Reem+Kufi:wght@400;600&display=swap';
 document.head.appendChild(font);
 const css = `
 .hero{position:relative;overflow:hidden;display:block!important;padding:0 7% 36px!important;border-radius:0!important;text-align:right!important;
 background:radial-gradient(circle at 50% 30%,color-mix(in srgb,var(--main) 28%,transparent),transparent 62%),var(--bg)!important}
 .hero::before{display:none!important}
 .hero .ph{position:absolute;left:50%;top:0;width:min(100%,560px);transform:translateX(-50%);z-index:1;display:block;aspect-ratio:900/877;object-fit:cover;
 -webkit-mask:linear-gradient(#000 0,#000 66%,transparent 100%);mask:linear-gradient(#000 0,#000 66%,transparent 100%)}
 .hero .art{display:none!important}
 .hero>div:not(.ph){position:relative;z-index:4;margin-top:calc(97vw - 36px);max-width:560px}
 .hero h1{font:600 clamp(26px,6.4vw,40px)/1.35 'Reem Kufi',Tahoma,sans-serif!important;margin:0 0 8px}
 .hero p{font-size:16px!important;margin:0 0 20px!important;max-width:30ch}
 .hero .cta{border-radius:14px;padding:13px 40px;font-family:'Reem Kufi',Tahoma,sans-serif;font-weight:600}
 .hero .meta{display:flex;gap:18px;margin-top:22px;padding-top:12px;border-top:1px solid color-mix(in srgb,var(--text) 14%,transparent);font-size:13px;color:var(--mut)}
 @media (min-width:800px){
 .hero{min-height:540px;background:radial-gradient(circle at 24% 45%,color-mix(in srgb,var(--main) 26%,transparent),transparent 55%),var(--bg)!important}
 .hero .ph{left:0;top:0;transform:none;width:54%;max-width:none;height:100%;aspect-ratio:auto;object-position:center 18%;
 -webkit-mask-image:linear-gradient(to right,#000 55%,transparent 100%),linear-gradient(#000 0,#000 78%,transparent 100%);-webkit-mask-composite:source-in;
 mask-image:linear-gradient(to right,#000 55%,transparent 100%),linear-gradient(#000 0,#000 78%,transparent 100%);mask-composite:intersect}
 .hero>div:not(.ph){margin-top:140px;max-width:40%}
 .hero h1{font-size:44px}
 }`;
 const st = document.createElement('style');
 st.textContent = css;
 document.head.appendChild(st);
 function build() {
 const h = document.querySelector('.hero');
 if (!h || h.querySelector('.ph')) return;
 const ph = document.createElement('img');
 ph.className = 'ph';
 ph.alt = '';
 ph.src = 'hero.jpg';
 ph.onerror = () => ph.remove();
 h.prepend(ph);
 const box = h.querySelector('.cta') && h.querySelector('.cta').parentNode;
 if (box) {
 const m = document.createElement('div');
 m.className = 'meta';
 ['\u0639\u0644\u0627\u062c \u0637\u0628\u064a\u0639\u064a', '\u062d\u062c\u0627\u0645\u0629', '\u0645\u0633\u0627\u062c', '\u062a\u0645\u0631\u064a\u0636 \u0645\u0646\u0632\u0644\u064a'].forEach(t => { const s = document.createElement('span'); s.textContent = t; m.appendChild(s); });
 box.appendChild(m);
 }
 }
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();