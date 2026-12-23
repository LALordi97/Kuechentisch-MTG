// Planechase (23.12.2026, Paket 3): Sea of Sand (Ziehen für jeden Spieler), Kilnspire District (Mana pro Ladungsmarke) für mich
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
  ['Sea of Sand', 'Kilnspire District'].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  // Sea of Sand: ich ziehe ein Land (+3) und eine Nichtland-Karte (−3); die KI ebenso
  start([P['Sea of Sand'], P['The Fourth Sphere']]);
  ev('S.library = [newCard({n:"Wald", type:"Basic Land — Forest", o:""}), newCard({n:"Bär", type:"Creature — Bear", o:"", pw:2, tg:2}), newCard({n:"Bär2", type:"Creature — Bear", o:"", pw:2, tg:2})]');
  ev('draw(1)'); await wait(250); await drain();
  check(ev('S.life') === 23, `Sea of Sand: ich ziehe ein Land – 3 Leben (${ev('S.life')})`);
  ev('draw(2)'); await wait(300); await drain();
  check(ev('S.life') === 17, `Sea of Sand: ich ziehe zwei Nichtland-Karten – 6 Leben weniger (${ev('S.life')})`);
  ev('BOT.library = [newCard({n:"Insel", type:"Basic Land — Island", o:""}), newCard({n:"Opt", type:"Instant", o:""})]');
  ev('withBot("bot", () => botDraw(2))'); await wait(100);
  check(ev('BOT.life') === 20 && ev('S.life') === 17, `Sea of Sand: die KI zieht Land und Nichtland – +3 −3 (${ev('BOT.life')})`);
  ev('BOT.library = [newCard({n:"Insel", type:"Basic Land — Island", o:""})]'); ev('withBot("bot", () => botDraw(1))'); await wait(100);
  check(ev('BOT.life') === 23, `Sea of Sand: die KI zieht ein Land – 3 Leben (${ev('BOT.life')})`);
  // Kilnspire District: beim Hinwechseln eine Ladungsmarke und {R} pro Marke
  start([P['The Fourth Sphere'], P['Kilnspire District']]);
  await (async () => { const pr = ev('planeswalk()'); await wait(300); await drain(); await pr; await wait(150); await drain(); })();
  check(ev('S.pc.cur.n') === 'Kilnspire District' && ev('S.pc.cur.c') === 1 && ev('S.pool.R') === 1, `Kilnspire: 1 Marke, {R} (${ev('S.pc.cur.c')}, ${ev('S.pool.R')})`);
  await mineEv({kind:'phase', phase:'main', mine:true});
  check(ev('S.pc.cur.c') === 2 && ev('S.pool.R') === 3, `Kilnspire: erstes Hauptsegment – 2 Marken, {R}{R} dazu (${ev('S.pc.cur.c')}, ${ev('S.pool.R')})`);
  // «… and at the beginning of your upkeep»: Inys Haen mahlt drei – bei mir und bei der KI
  start([P['Inys Haen'], P['The Fourth Sphere']]);
  await mineEv({kind:'phase', phase:'upkeep', mine:true});
  check(ev('S.gy.length') === 3, `Inys Haen: mein Versorgungssegment – drei Karten gemahlen (${ev('S.gy.length')})`);
  ev('TURN.active = BOT_ID; BOT.gy = []'); botEv('upkeep', {}); await wait(50);
  check(ev('BOT.gy.length') === 3, `Inys Haen: Versorgungssegment der KI – drei Karten gemahlen (${ev('BOT.gy.length')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
