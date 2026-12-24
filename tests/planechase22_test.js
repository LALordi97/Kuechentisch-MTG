// Planechase (24.12.2026): Enttappschritt – The Eon Fog, Horizon Boughs, Edge of Malacol (für mich und die KI)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const P = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_planes.json'), 'utf8')).map(([n, type, o]) => [n, {n, type, o, img:null, phen:/Phenomenon/.test(type)}]));
const open = () => !$('#modal').hidden;
const click = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.trim().startsWith(t)); if(b){ b.click(); await wait(40); } return !!b; };
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()'); ev('LOOK.autoPay = false');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const drain = async () => { for(let i = 0; i < 8 && open(); i++){ if(!(await click('Weiter')) && !(await click('Ja')) && !(await click('OK'))) break; await wait(60); } };
  ev('PC.quiet = true');
  const clickCard = async (name) => { const el = [...d.querySelectorAll('#modalBox .card')].find(e => !name || e.textContent.includes(name)); if(el){ el.click(); await wait(40); } return !!el; };
  const start = (deck, act = 'me.id') => { w.__d = deck; ev(`S.bf = []; S.hand = []; S.gy = []; S.life = 20; S.pool = emptyPoolObj(); S.library = Array(20).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); BOT.bf = []; BOT.hand = []; BOT.life = 20; BOT.library = Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""})); TURN = {active:${act}, n:5, starter:me.id, phase:2}; pcStart(window.__d)`); };
  const card = (n, type, o = '', pw, tg) => ev('newCard')({n, type, o, pw, tg, mc:'{1}', cmc:1, img:null});
  const mineEv = async (e) => { w.__e = e; ev('abilEvent(window.__e)'); await wait(250); await drain(); await wait(100); };
  const botEv = (kind, e) => { w.__e = e; ev(`withBot("bot", () => { botTrig(${JSON.stringify(kind)}, Object.assign(window.__e, {pid: window.__e.pid || BOT_ID})); })`); };
  const rollPick = async (fn) => { ev('PC.roll = () => 0'); const pr = ev('planarRoll()'); await wait(300); await fn(); await wait(100); await drain(); const r = await pr; await wait(150); await drain(); return r; };
  ['The Eon Fog', 'Horizon Boughs', 'Edge of Malacol'].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  const myTurn = async () => { ev('TURN.active = me.id; onMyTurnStart()'); await wait(150); await drain(); };
  const botTurn = async () => { ev('PC.roll = () => 3; BOT.active = true; TURN = {active:BOT_ID, n:TURN.n + 1, starter:BOT_ID, phase:2}'); let done = false; const p = ev('botTurn()'); Promise.resolve(p).then(() => { done = true; }); for(let i = 0; i < 400 && !done; i++){ await wait(20); if(open()){ const b = [...d.querySelectorAll('#modalBox button')].find(x => /Blocker bestätigen|Weiter|^OK|Keine/.test(x.textContent.trim())); if(b) b.click(); } } await wait(50); await drain(); };
  const setup = () => { w.__a = card('Bär', 'Creature — Bear', '', 2, 2); w.__b = card('Wolf', 'Creature — Wolf', 'Defender', 2, 2); ev('window.__a.tap = true; window.__b.tap = true; S.bf.push(window.__a); BOT.bf.push(window.__b); commit()'); };
  // The Eon Fog: niemand enttappt
  start([P['The Eon Fog'], P['The Fourth Sphere']]); setup();
  await myTurn(); check(ev('window.__a.tap') === true, `Eon Fog: mein Bär bleibt getappt`);
  await botTurn(); check(ev('window.__b.tap') === true, `Eon Fog: der Wolf der KI bleibt getappt`);
  // Horizon Boughs: im Zug der KI enttappt auch mein Bär, in meinem Zug auch der Wolf
  start([P['Horizon Boughs'], P['The Fourth Sphere']], 'BOT_ID'); setup();
  await botTurn(); check(ev('window.__a.tap') === false && ev('window.__b.tap') === false, `Horizon Boughs: im Zug der KI enttappen Bär und Wolf (${ev('window.__a.tap')}, ${ev('window.__b.tap')})`);
  ev('window.__a.tap = true; window.__b.tap = true');
  await myTurn(); check(ev('window.__a.tap') === false && ev('window.__b.tap') === false, `Horizon Boughs: in meinem Zug enttappen Bär und Wolf`);
  // ohne Horizon Boughs bleibt der Wolf in meinem Zug getappt
  start([P['The Fourth Sphere'], P['Horizon Boughs']]); setup();
  await myTurn(); check(ev('window.__a.tap') === false && ev('window.__b.tap') === true, `ohne Boughs: nur mein Bär enttappt`);
  // Edge of Malacol: getappte Kreaturen erhalten zwei Marken statt zu enttappen, Länder enttappen
  start([P['Edge of Malacol'], P['The Fourth Sphere']]); setup(); w.__l = card('Wald', 'Basic Land — Forest'); ev('window.__l.tap = true; S.bf.push(window.__l)');
  await myTurn(); check(ev('window.__a.tap') === true && ev('power(window.__a)') === 4 && ev('window.__l.tap') === false, `Malacol: Bär getappt mit zwei Marken (4/4), Wald enttappt (${ev('power(window.__a)')})`);
  check(ev('window.__b.tap') === true && ev('power(window.__b)') === 2, `Malacol: der Wolf der KI bleibt in meinem Zug unberührt`);
  await botTurn(); check(ev('window.__b.tap') === true && ev('power(window.__b)') === 4, `Malacol: im Zug der KI erhält der Wolf zwei Marken (${ev('power(window.__b)')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
