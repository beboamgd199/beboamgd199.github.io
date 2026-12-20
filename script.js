// ===== settings: change these =====
const WHATSAPP = ''; // brother's number, like: 201012345678
const SITE_NAME = '\u0627\u0633\u0645 \u0627\u0644\u0645\u0648\u0642\u0639';
const PRICES = { // write the price between the quotes
 physio: '', massage: '',
 wet1: '', wet2: '', wet3: '',
 dry1: '', dry2: '', dry3: '',
 surgery: '', wound: '', stitches: '', cannula: '', drip: ''
};
// ===== services =====
const SERVICES = {
 physio: [
 { id: 'physio', name: '\u062c\u0644\u0633\u0629 \u0639\u0644\u0627\u062c \u0637\u0628\u064a\u0639\u064a' },
 { id: 'wet', name: '\u062d\u062c\u0627\u0645\u0629 \u0631\u0637\u0628\u0629', packs: true },
 { id: 'dry', name: '\u062d\u062c\u0627\u0645\u0629 \u062c\u0627\u0641\u0629', packs: true },
 { id: 'massage', name: '\u0645\u0633\u0627\u062c \u0641\u0648\u0644 \u0628\u0648\u062f\u064a' }
 ],
 nursing: [
 { id: 'surgery', name: '\u062e\u062f\u0645\u0627\u062a \u0645\u0627 \u0628\u0639\u062f \u0627\u0644\u0639\u0645\u0644\u064a\u0627\u062a' },
 { id: 'wound', name: '\u062a\u063a\u064a\u064a\u0631 \u0639\u0644\u0649 \u0627\u0644\u062c\u0631\u0648\u062d' },
 { id: 'stitches', name: '\u0641\u0643 \u0627\u0644\u063a\u0631\u0632' },
 { id: 'cannula', name: '\u062a\u0631\u0643\u064a\u0628 \u0643\u0627\u0646\u064a\u0648\u0644\u0627' },
 { id: 'drip', name: '\u062a\u0639\u0644\u064a\u0642 \u0645\u062d\u0644\u0648\u0644' }
 ]
};
const PARTS = ['\u0638\u0647\u0631', '\u0638\u0647\u0631 \u0648\u062f\u0631\u0627\u0639', '\u0638\u0647\u0631 \u0648\u0631\u062c\u0644'];
// ===== pages =====
const $ = id => document.getElementById(id);
let selected = null; // the service the client picked
let client = null; // the client's data
function show(page) {
 document.querySelectorAll('.page').forEach(p => p.hidden = p.id !== page);
 scrollTo(0, 0);
}
const priceText = id => PRICES[id] ? `${PRICES[id]} \u062c\u0646\u064a\u0647` : '';
function card(title, id, label, onClick) {
 const box = document.createElement('div');
 box.className = 'card';
 box.innerHTML = '<div><strong></strong><small></small></div><button></button>';
 box.querySelector('strong').textContent = title;
 box.querySelector('small').textContent = priceText(id);
 box.querySelector('button').textContent = label;
 box.querySelector('button').onclick = onClick;
 return box;
}
function book(name, id) {
 selected = { name, price: priceText(id) };
 $('chosen').textContent = name;
 show('form');
}
function openPackages(service) {
 $('packTitle').textContent = `\u0628\u0627\u0643\u064a\u062f\u062c\u0627\u062a ${service.name}`;
 $('packList').replaceChildren(...PARTS.map((part, i) => {
 const name = `\u0645\u0633\u0627\u062c \u0641\u0648\u0644 \u0628\u0648\u062f\u064a + ${service.name} (${part})`;
 const id = service.id + (i + 1);
 return card(name, id, '\u0627\u062d\u062c\u0632', () => book(name, id));
 }));
 show('packages');
}
function showTab(tab) {
 document.querySelectorAll('.tab').forEach(t =>
 t.classList.toggle('on', t.dataset.tab === tab));
 $('list').replaceChildren(...SERVICES[tab].map(s => s.packs
 ? card(s.name, s.id, '\u0627\u0644\u0628\u0627\u0643\u064a\u062f\u062c\u0627\u062a', () => openPackages(s))
 : card(s.name, s.id, '\u0627\u062d\u062c\u0632', () => book(s.name, s.id))));
}
function bookingText() {
 const lines = ['\u0637\u0644\u0628 \u062d\u062c\u0632 \u062c\u062f\u064a\u062f', `\u0627\u0644\u062e\u062f\u0645\u0629: ${selected.name}`];
 if (selected.price) lines.push(`\u0627\u0644\u0633\u0639\u0631: ${selected.price}`);
 lines.push(`\u0627\u0644\u0627\u0633\u0645: ${client.client}`, `\u0627\u0644\u0645\u0648\u0628\u0627\u064a\u0644: ${client.phone}`,
 `\u0627\u0644\u0633\u0646: ${client.age}`, `\u0627\u0644\u0639\u0646\u0648\u0627\u0646: ${client.address}`);
 if (client.notes) lines.push(`\u0645\u0644\u0627\u062d\u0638\u0627\u062a: ${client.notes}`);
 return lines.join('\n');
}
document.querySelectorAll('.tab').forEach(t => t.onclick = () => showTab(t.dataset.tab));
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => show(b.dataset.go));
$('booking').onsubmit = event => {
 event.preventDefault();
 client = Object.fromEntries(new FormData(event.target));
 $('summary').textContent = bookingText();
 show('review');
};
$('send').onclick = () =>
 open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(bookingText())}`, '_blank');
$('siteName').textContent = SITE_NAME;
document.title = SITE_NAME;
showTab('physio');
// ===== 3D intro (no need to edit) =====
$('skip').onclick = () => $('intro').remove();
(function () {
const intro = document.getElementById('intro');
const btn = document.getElementById('start');
const title = document.getElementById('title');
const canvas = document.getElementById('c');
const gl = canvas.getContext('webgl2');
if (!gl) return intro.remove(); // no 3D
const LENGTH = 6; // intro length in seconds
let startTime = null, seed = 21, W, H, targets = [];
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
const sub = (a, b) => add(a, b, -1);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2],
 a[0] * b[1] - a[1] * b[0]];
const norm = a => { const n = Math.hypot(...a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
const jit = n => [(rnd() - .5) * n, (rnd() - .5) * n, (rnd() - .5) * n];
// ---------- geometry: every vertex knows when the electricity reaches it ----------
const data = [], index = []; // x y z, normal, arrival time, beat time
const push = (p, n, t, beat) => data.push(...p, ...n, t, beat) / 8 - 1;
// tapering 3D tube with a rough surface
function tube(pts, r0, r1, times, sides = 7) {
 const base = data.length / 8;
 let side = [0, 1, 0];
 pts.forEach((p, i) => {
 const dir = norm(sub(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)]));
 side = norm(sub(side, add([0, 0, 0], dir, dot(side, dir))));
 const up = cross(dir, side), u = i / (pts.length - 1);
 const r = (r1 + (r0 - r1) * Math.pow(1 - u, 2)) * (.8 + rnd() * .45);
 for (let j = 0; j < sides; j++) {
 const a = j / sides * Math.PI * 2;
 const n = add(add([0, 0, 0], side, Math.cos(a)), up, Math.sin(a));
 push(add(p, n, r), n, times[i], -100);
 }
 });
 for (let i = 0; i < pts.length - 1; i++)
 for (let j = 0; j < sides; j++) {
 const a = base + i * sides + j, b = base + i * sides + (j + 1) % sides;
 index.push(a, b, a + sides, b, b + sides, a + sides);
 }
}
// one dendrite that splits into thinner ones
function branch(from, dir, radius, steps, time, depth) {
 const pts = [from], times = [time];
 let p = from;
 for (let i = 1; i <= steps; i++) {
 dir = norm(add(dir, jit(.65)));
 const len = 9 + rnd() * 7;
 p = add(p, dir, len);
 time += len / 330;
 pts.push(p);
 times.push(time);
 if (depth > 0 && i > 2 && rnd() < .25)
 branch(p, norm(add(dir, jit(1.8))), radius * (1 - i / steps) * .7 + .5,
 Math.round(steps * .65), time, depth - 1);
 }
 tube(pts, radius, .35, times, radius > 4 ? 9 : 5);
}
// cell body: a lumpy ball stretched towards its dendrites
function soma(c, arms, radius, time) {
 const base = data.length / 8, A = 36, B = 24;
 for (let i = 0; i <= B; i++)
 for (let j = 0; j <= A; j++) {
 const th = i / B * Math.PI, ph = j / A * Math.PI * 2;
 const n = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
 let r = 1 + .12 * Math.sin(n[0] * 9) * Math.sin(n[1] * 8 + n[2] * 7);
 arms.forEach(a => r += Math.pow(Math.max(0, dot(n, a)), 18) * .9);
 push(add(c, n, radius * r), n, time, time);
 }
 for (let i = 0; i < B; i++)
 for (let j = 0; j < A; j++) {
 const a = base + i * (A + 1) + j, b = a + A + 1;
 index.push(a, a + 1, b, a + 1, b + 1, b);
 }
}
function neuron(c, time, count, size) {
 const arms = [];
 for (let i = 0; i < count; i++) {
 const a = i / count * Math.PI * 2 + rnd();
 arms.push(norm([Math.cos(a), Math.sin(a), (rnd() - .5) * 1.4]));
 }
 soma(c, arms, 17 * size, time);
 arms.forEach(d => branch(add(c, d, 17 * size), d, 8.5 * size, 17, time, 2));
}
// long curved fibre from one cell to another
function axon(a, b, t0, t1, radius) {
 const pts = [], times = [], bend = jit(130), N = 60;
 for (let i = 0; i <= N; i++) {
 const u = i / N, w = Math.sin(u * Math.PI);
 let p = add(add(a, sub(b, a), u), bend, w);
 p = add(p, jit(3), w);
 pts.push(p);
 times.push(t0 + (t1 - t0) * u);
 }
 tube(pts, radius * 1.8, radius, times);
 return { pts, times };
}
// ---------- the network ----------
const main = [[-620, -20, 0], [0, 0, 0], [420, 90, -420]];
const reach = [.3, 1.4, 3.1]; // when the signal reaches each main cell
const route = [];
for (let i = 1; i < main.length; i++) {
 neuron(main[i], reach[i], 9, 1.25);
 route.push(axon(main[i - 1], main[i], i > 1 ? reach[i - 1] + .4 : reach[0], reach[i], 3.4));
}
for (let i = 0; i < 22; i++) {
 const from = 1 + i % 2;
 const p = add(main[from], [(rnd() - .5) * 1100, (rnd() - .5) * 620, (rnd() - .7) * 800]);
 const t0 = reach[from] + .5, t1 = t0 + Math.hypot(...sub(p, main[from])) / 420;
 axon(main[from], p, t0, t1, 1.3);
 neuron(p, t1, 6, .65);
}
// ---------- shaders ----------
function program(vs, fs) {
 const p = gl.createProgram();
 [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => {
 const s = gl.createShader(type);
 gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + src);
 gl.compileShader(s);
 if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
 gl.attachShader(p, s);
 });
 gl.linkProgram(p);
 return p;
}
const scene = program(`
 layout(location=0) in vec3 pos; layout(location=1) in vec3 normal;
 layout(location=2) in float arrive; layout(location=3) in float beat;
 uniform mat4 cam; uniform float time;
 out vec3 P, N; out float A, B;
 void main() {
 float since = time - beat;
 B = since > 0.0 && beat > -50.0 ? exp(-since * 2.6) : 0.0;
 P = pos + normal * B * 4.0 * (1.0 + sin(since * 22.0));
 N = normal; A = arrive;
 gl_Position = cam * vec4(P, 1.0);
 }`, `
 in vec3 P, N; in float A, B;
 uniform vec3 eye; uniform float time; out vec4 color;
 float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); }
 float noise(vec3 p) {
 vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
 return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x),
 mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
 mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
 mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
 }
 void main() {
 float grain = noise(P * .35) * .65 + noise(P * 1.3) * .35;
 vec3 bump = vec3(noise(P * .6), noise(P * .6 + 7.0), noise(P * .6 + 13.0)) - .5;
 vec3 n = normalize(N + bump * .9), v = normalize(eye - P);
 float rim = pow(1.0 - abs(dot(n, v)), 2.2);
 float sun = max(dot(n, normalize(vec3(-.4, .8, .5))), 0.0);
 vec3 c = vec3(.016, .042, .05) + vec3(.07, .15, .17) * sun * grain
 + vec3(.12, .34, .4) * rim * (.5 + grain);
 c += vec3(.25, .9, 1.0) * pow(sun, 24.0) * .12;
 float k = time - A; // electricity
 if (k > 0.0) {
 float flash = exp(-k * 6.0), flicker = .75 + .5 * noise(P * .12 - time * 9.0);
 c += (vec3(.15, .65, 1.0) * flash * 1.8 + vec3(1.0) * exp(-k * 14.0)) * flicker;
 c += vec3(.01, .07, .11) * (.4 + rim); // stays slightly awake
 }
 c += vec3(.2, .75, .95) * B * (.35 + rim + grain * .5);
 float w = time - (4.3 + A * .08); // last wave lights the whole network
 if (w > 0.0) c += vec3(.12, .6, .9) * exp(-w * 2.2) * (.5 + rim)
 + vec3(.015, .09, .13) * min(w * 3.0, 1.0) * (.4 + rim);
 float fog = exp(-max(length(eye - P) - 250.0, 0.0) * .00145);
 color = vec4(mix(vec3(.004, .012, .02), c, fog), 1.0);
 }`);
const quad = `out vec2 uv;
 void main() { uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
 gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0); }`;
const blur = program(quad, `
 in vec2 uv; uniform sampler2D tex; uniform vec2 step; out vec4 color;
 void main() {
 vec3 sum = vec3(0);
 for (int i = -6; i <= 6; i++) {
 vec3 c = texture(tex, uv + step * float(i)).rgb;
 sum += max(c - .12, 0.0) * exp(-float(i * i) / 16.0);
 }
 color = vec4(sum / 5.0, 1.0);
 }`);
const mixer = program(quad, `
 in vec2 uv; uniform sampler2D tex, glow; out vec4 color;
 void main() {
 vec3 c = texture(tex, uv).rgb + texture(glow, uv).rgb * 1.3;
 float edge = 1.0 - dot(uv - .5, uv - .5) * 1.1;
 color = vec4((1.0 - exp(-c * 1.5)) * edge, 1.0);
 }`);
const vao = gl.createVertexArray();
gl.bindVertexArray(vao);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(index), gl.STATIC_DRAW);
[[0, 3, 0], [1, 3, 12], [2, 1, 24], [3, 1, 28]].forEach(([i, n, offset]) => {
 gl.enableVertexAttribArray(i);
 gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, offset);
});
const empty = gl.createVertexArray();
function target(w, h, depth) {
 const tex = gl.createTexture(), fb = gl.createFramebuffer();
 gl.bindTexture(gl.TEXTURE_2D, tex);
 gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
 gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
 gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
 gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
 if (depth) {
 const rb = gl.createRenderbuffer();
 gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
 gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
 }
 return { tex, fb, w, h };
}
function resize() {
 W = canvas.width = innerWidth;
 H = canvas.height = innerHeight;
 targets = [target(W, H, true), target(W >> 2, H >> 2), target(W >> 2, H >> 2)];
}
// ---------- camera ----------
function signal(t) { // where the electricity is
 for (const r of route) {
 const n = r.pts.length - 1, a = r.times[0], b = r.times[n];
 if (t <= b) return r.pts[Math.round(Math.max(0, (t - a) / (b - a)) * n)];
 }
 return main[main.length - 1];
}
const smooth = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
function matrix(eye, look) {
 const z = norm(sub(eye, look)), x = norm(cross([0, 1, 0], z)), y = cross(z, x);
 const f = 1.7 * Math.min(1, H / W * 1.6), near = 5, far = 6000;
 const sx = f * H / W, a = (far + near) / (near - far), b = 2 * far * near / (near - far);
 const tx = -dot(x, eye), ty = -dot(y, eye), tz = -dot(z, eye);
 return [sx * x[0], f * y[0], a * z[0], -z[0], sx * x[1], f * y[1], a * z[1], -z[1],
 sx * x[2], f * y[2], a * z[2], -z[2], sx * tx, f * ty, a * tz + b, -tz];
}
function draw(now) {
 const t = startTime ? (now - startTime) / 1000 : 0;
 // follow behind the signal, then pull back to show the whole network
 let look = [0, 0, 0];
 for (let i = 0; i < 24; i++) look = add(look, signal(t + .25 - i * .045), 1 / 24);
 let eye = add(look, [-90 + Math.sin(t * .5) * 60, 45, 330]);
 const intoStart = smooth(t / .9), out = smooth((t - 3.8) / 1.8);
 look = add(main[1], sub(look, main[1]), intoStart);
 eye = add(add(main[1], [-60, 30, 520]), sub(eye, add(main[1], [-60, 30, 520])), intoStart);
 look = add(look, sub([200, 40, -250], look), out);
 eye = add(eye, sub([-150, 260, 620], eye), out);
 const [full, small, soft] = targets;
 gl.bindFramebuffer(gl.FRAMEBUFFER, full.fb);
 gl.viewport(0, 0, W, H);
 gl.enable(gl.DEPTH_TEST);
 gl.clearColor(.004, .012, .02, 1);
 gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
 gl.useProgram(scene);
 const at = name => gl.getUniformLocation(scene, name);
 gl.uniformMatrix4fv(at('cam'), false, matrix(eye, look));
 gl.uniform3fv(at('eye'), eye);
 gl.uniform1f(at('time'), startTime ? t : -1);
 gl.bindVertexArray(vao);
 gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_INT, 0);
 // glow: blur the bright parts, then add them on top
 gl.disable(gl.DEPTH_TEST);
 gl.bindVertexArray(empty);
 const pass = (fb, w, h, prog, textures) => {
 gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
 gl.viewport(0, 0, w, h);
 gl.useProgram(prog);
 textures.forEach(([name, tex], i) => {
 gl.activeTexture(gl.TEXTURE0 + i);
 gl.bindTexture(gl.TEXTURE_2D, tex);
 gl.uniform1i(gl.getUniformLocation(prog, name), i);
 });
 gl.activeTexture(gl.TEXTURE0);
 };
 pass(small.fb, small.w, small.h, blur, [['tex', full.tex]]);
 gl.uniform2f(gl.getUniformLocation(blur, 'step'), 1.6 / small.w, 0);
 gl.drawArrays(gl.TRIANGLES, 0, 3);
 pass(soft.fb, soft.w, soft.h, blur, [['tex', small.tex]]);
 gl.uniform2f(gl.getUniformLocation(blur, 'step'), 0, 1.6 / soft.h);
 gl.drawArrays(gl.TRIANGLES, 0, 3);
 pass(null, W, H, mixer, [['tex', full.tex], ['glow', soft.tex]]);
 gl.drawArrays(gl.TRIANGLES, 0, 3);
 if (t > LENGTH - 1.8) title.classList.add('show');
 if (!intro.classList.contains('hide')) requestAnimationFrame(draw);
}
btn.onclick = () => {
 startTime = performance.now();
 btn.style.display = 'none';
 setTimeout(() => intro.classList.add('hide'), LENGTH * 1000);
};
addEventListener('resize', resize);
resize();
requestAnimationFrame(draw);
})();