// =============== SETTINGS ===============
// 1) paste your firebaseConfig here (copy button in Firebase console)
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBFtTrNKDPek2uksTk0iuZjMffpccx1VKw",
  authDomain: "dr-abanob-aa7e5.firebaseapp.com",
  projectId: "dr-abanob-aa7e5",
  storageBucket: "dr-abanob-aa7e5.firebasestorage.app",
  messagingSenderId: "303754038663",
  appId: "1:303754038663:web:4894504dfed256d4521722",
  measurementId: "G-M676BTF9SE"
};
const PHONE = '201121555937'; // brother's WhatsApp, like: 201012345678
const MY_PRICES = { // write prices later between the quotes
 physio: '', massage: '',
 wet1: '', wet2: '', wet3: '',
 dry1: '', dry2: '', dry3: '',
 surgery: '', wound: '', stitches: '', cannula: '', drip: ''
};
const DAYS = [2, 3, 4, 5]; // 0 Sunday ... 2 Tuesday, 5 Friday
const TIMES = [
 { hour: 10, label: '\u0645\u0646 10 \u0644\u0640 12 \u0627\u0644\u0635\u0628\u062d' },
 { hour: 14, label: '\u0645\u0646 2 \u0644\u0640 4 \u0627\u0644\u0639\u0635\u0631' }
];
// ========================================
const FIREBASE_URL = 'https://www.gstatic.com/firebasejs/10.12.2/';
const box = $('slots');
let db, auth, fb, chosen = null, booked = null;
Object.assign(PRICES, MY_PRICES);
showTab('physio');

// WhatsApp: one place builds every link, always with the brother's number.
// phone/tablet: wa.me opens his chat directly. computer: WhatsApp Web chat.
const IS_MOBILE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
 || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
function waLink(text) {
 const phone = PHONE.replace(/\D/g, '');
 const msg = text ? encodeURIComponent(text) : '';
 return IS_MOBILE
 ? `https://wa.me/${phone}?text=${msg}`
 : `https://web.whatsapp.com/send?phone=${phone}&text=${msg}`;
}
if (PHONE) document.querySelectorAll('.wa').forEach(a => a.href = waLink(''));

const say = text => $('status').textContent = text;
const pad = n => String(n).padStart(2, '0');
// the coming 7 days: a new week appears by itself
function weekSlots() {
 const list = [], now = new Date();
 for (let i = 0; i < 180; i++) {
 const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
 if (!DAYS.includes(day.getDay())) continue;
 const date = `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
 const title = day.toLocaleDateString('ar-EG',
 { weekday: 'long', day: 'numeric', month: 'long' });
 for (const time of TIMES) {
 const start = new Date(day);
 start.setHours(time.hour);
 if (start > now) list.push({ id: `${date}_${time.hour}`, date, title, time: time.label });
 }
 }
 return list;
}
async function connect() {
 if (fb) return true;
 if (firebaseConfig.apiKey === 'PASTE_HERE') {
 say('\u0644\u0633\u0647 \u0645\u0627 \u0644\u0635\u0642\u062a\u0634 firebaseConfig \u0641\u064a database.js');
 return false;
 }
 try {
 const [app, a, f] = await Promise.all(['app', 'auth', 'firestore']
 .map(name => import(`${FIREBASE_URL}firebase-${name}.js`)));
 const project = app.initializeApp(firebaseConfig);
 auth = a.getAuth(project);
 db = f.getFirestore(project);
 fb = { ...a, ...f };
 await auth.authStateReady();
 fb.onAuthStateChanged(auth, showLogin);
 return true;
 } catch (e) {
 console.error(e);
 say('\u0645\u0634 \u0642\u0627\u062f\u0631 \u0623\u0648\u0635\u0644 \u0644\u0642\u0627\u0639\u062f\u0629 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a\u060c \u0627\u062a\u0623\u0643\u062f \u0645\u0646 \u0627\u0644\u0646\u062a \u0648\u0645\u0646 \u0627\u0644\u0640 config');
 return false;
 }
}
function showLogin() {
 $('login').hidden = !!auth.currentUser || !!booked;
}
// show only the appointments that nobody took
async function loadSlots() {
 chosen = booked = null;
 $('send').hidden = true;
 $('confirm').hidden = false;
 say('');
 box.textContent = '\u0628\u0646\u062c\u064a\u0628 \u0627\u0644\u0645\u0648\u0627\u0639\u064a\u062f...';
 let taken = new Set();
 if (await connect()) {
 try {
 const all = weekSlots();
 const found = await fb.getDocs(fb.query(fb.collection(db, 'slots'),
 fb.where(fb.documentId(), '>=', all.length ? all[0].date : '9999')));
 taken = new Set(found.docs.map(d => d.id));
 showLogin();
 } catch (e) {
 console.error(e);
 say('\u0645\u0634 \u0642\u0627\u062f\u0631 \u0623\u0642\u0631\u0623 \u0627\u0644\u0645\u0648\u0627\u0639\u064a\u062f\u060c \u0627\u062a\u0623\u0643\u062f \u0625\u0646 \u0627\u0644\u0642\u0648\u0627\u0639\u062f (Rules) \u0645\u0646\u0634\u0648\u0631\u0629');
 }
 }
const open = weekSlots().filter(s => !taken.has(s.id));
const cut = open.length ? new Date(open[0].date + 'T00:00:00') : null;
if (cut) cut.setDate(cut.getDate() + 7);
const lastDay = cut ? `${cut.getFullYear()}-${pad(cut.getMonth() + 1)}-${pad(cut.getDate())}` : '';
const free = open.filter(s => s.date < lastDay);
 box.replaceChildren(...free.map(slot => {
 const b = document.createElement('button');
 b.type = 'button';
 b.className = 'slot';
 b.textContent = `${slot.title} - ${slot.time}`;
 b.onclick = () => {
 chosen = slot;
 box.querySelectorAll('.slot').forEach(x => x.classList.toggle('on', x === b));
 $('summary').textContent = fullText(slot);
 };
 return b;
 }));
 if (!free.length) box.textContent = '\u0643\u0644 \u0645\u0648\u0627\u0639\u064a\u062f \u0627\u0644\u0623\u0633\u0628\u0648\u0639 \u0627\u062a\u062d\u062c\u0632\u062a\u060c \u062c\u0631\u0628 \u0628\u0639\u062f\u064a\u0646';
}
const fullText = slot => `${bookingText()}\n\u0627\u0644\u0645\u064a\u0639\u0627\u062f: ${slot.title} - ${slot.time}`;
async function confirmBooking() {
 if (!chosen) return say('\u0627\u062e\u062a\u0627\u0631 \u0645\u064a\u0639\u0627\u062f \u0627\u0644\u0623\u0648\u0644');
 if (!await connect()) return;
 if (!auth.currentUser) {
 say('\u0633\u062c\u0644 \u062f\u062e\u0648\u0644\u0643 \u0627\u0644\u0623\u0648\u0644 \u0639\u0634\u0627\u0646 \u062a\u0623\u0643\u062f \u0627\u0644\u062d\u062c\u0632');
 if (window.care && window.care.login) window.care.login(confirmBooking);
 return;
 }
 $('confirm').disabled = true;
 say('\u0628\u0646\u062d\u062c\u0632...');
 const data = {
 uid: auth.currentUser.uid, service: selected.name, name: client.client,
 phone: client.phone, age: client.age, address: client.address, notes: client.notes || ''
 };
 const batch = fb.writeBatch(db);
 batch.set(fb.doc(db, 'bookings', chosen.id), data);
 batch.set(fb.doc(db, 'slots', chosen.id), { taken: true });
 try {
 await batch.commit();
 booked = chosen;
 box.textContent = '';
 $('confirm').hidden = true;
 $('send').hidden = false;
 showLogin();
 say('\u062a\u0645 \u062d\u062c\u0632 \u0645\u064a\u0639\u0627\u062f\u0643. \u062f\u0648\u0633 \u0625\u0631\u0633\u0627\u0644 \u0639\u0644\u0649 \u0648\u0627\u062a\u0633\u0627\u0628 \u0644\u0644\u062a\u0623\u0643\u064a\u062f');
 } catch (e) {
 console.error(e);
 await loadSlots();
 say('\u0645\u0627 \u0642\u062f\u0631\u0646\u0627\u0634 \u0646\u062d\u062c\u0632 \u0627\u0644\u0645\u064a\u0639\u0627\u062f \u062f\u0647\u060c \u0645\u0645\u0643\u0646 \u064a\u0643\u0648\u0646 \u0627\u062a\u062d\u062c\u0632. \u0627\u062e\u062a\u0627\u0631 \u063a\u064a\u0631\u0647');
 }
 $('confirm').disabled = false;
}
async function googleLogin() {
 if (!await connect()) return;
 try {
 await fb.signInWithPopup(auth, new fb.GoogleAuthProvider());
 say('');
 } catch (e) {
 console.error(e);
 say('\u0627\u0644\u062f\u062e\u0648\u0644 \u0628\u062c\u0648\u062c\u0644 \u0645\u0627 \u062a\u0645\u0634');
 }
}
// old account: sign in. new client: create the account
async function emailLogin(event) {
 event.preventDefault();
 if (!await connect()) return;
 const email = $('email').value, password = $('password').value;
 try {
 await fb.signInWithEmailAndPassword(auth, email, password);
 say('');
 } catch (e) {
 try {
 await fb.createUserWithEmailAndPassword(auth, email, password);
 say('');
 } catch (err) {
 console.error(err);
 say(err.code === 'auth/email-already-in-use'
 ? '\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u063a\u0644\u0637' : '\u0627\u062a\u0623\u0643\u062f \u0645\u0646 \u0627\u0644\u0625\u064a\u0645\u064a\u0644\u060c \u0648\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 6 \u062d\u0631\u0648\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644');
 }
 }
}
$('booking').addEventListener('submit', loadSlots);
$('confirm').onclick = confirmBooking;
$('google').onclick = googleLogin;
$('emailForm').onsubmit = emailLogin;
// opens the brother's chat with the booking message ready; the client only taps send
$('send').onclick = () => {
 const url = waLink(fullText(booked));
 if (!open(url, '_blank')) location.href = url;
};

// ===== used by nav.js (orders and settings tabs) =====
window.care = {
 times: TIMES,
 waLink,
 ready: connect,
 user: () => auth && auth.currentUser,
 google: googleLogin,
 logout: async () => { if (await connect()) await fb.signOut(auth); },
 orders: async () => {
 const snap = await fb.getDocs(fb.query(fb.collection(db, 'bookings'),
 fb.where('uid', '==', auth.currentUser.uid)));
 return snap.docs.map(d => ({ id: d.id, ...d.data() }));
 }
};

// ===== sign-in from the header / settings (used by nav.js) =====
window.care.email = async (email, password, mode) => {
 if (!await connect()) return 'config';
 const kind = e => ({ 'auth/invalid-credential': 'wrong', 'auth/wrong-password': 'wrong', 'auth/user-not-found': 'wrong',
 'auth/email-already-in-use': 'exists', 'auth/weak-password': 'weak', 'auth/invalid-email': 'invalid',
 'auth/network-request-failed': 'network', 'auth/too-many-requests': 'busy' }[e.code] || 'invalid');
 try {
 if (mode === 'signup') await fb.createUserWithEmailAndPassword(auth, email, password);
 else await fb.signInWithEmailAndPassword(auth, email, password);
 return '';
 } catch (e) { console.error(e); return kind(e); }
};
window.care.onUser = async fn => { if (await connect()) fb.onAuthStateChanged(auth, fn); };
