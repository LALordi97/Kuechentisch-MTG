// Planechase (Nacht 31.12.2026): Celestine Reef im Zug der KI – nach dem Chaos der KI scheidet sie bei 0 Leben nicht aus, bis ein Spieler die Ebene wechselt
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
  const CR = "Celestine Reef", PX = "Prahv", PN = "Panopticon";
  // KI würfelt Chaos auf Celestine Reef → geschützt
  start([P[CR], P[PX], P[PN]], 'BOT_ID'); ev('BOT.turn = 5; S.pc.rolls = 0; S.pc.rollKey = null; PC.roll = () => 0'); await ev('botPlanarRoll()'); await wait(200); await drain();
  check(ev('S.pc.reef') === ev('BOT_ID'), `Celestine Reef: Chaos der KI schützt die KI (reef ${ev('S.pc.reef')})`);
  ev('BOT.life = -3; botChanged(); commit()'); await wait(100);
  check(ev('botAlive().includes(BOT_ID)') && !ev('botLifeOut(BOT)'), `Celestine Reef: KI mit -3 Leben noch im Spiel`);
  check(ev('S.life') === 20 && !ev('S.lostAnnounced'), `Celestine Reef: ich bin auch noch im Spiel`);
  // Ebenenwechsel → KI scheidet aus
  ev('TURN.active = me.id; PC.roll = () => 1; S.pc.rolls = 0'); const pr = ev('planarRoll()'); await wait(300); await drain(); await pr; await wait(200); await drain();
  check(ev('S.pc.cur.n') !== CR && !ev('S.pc.reef'), `Celestine Reef: nach dem Ebenenwechsel kein Schutz mehr (${ev('S.pc.cur.n')})`);
  check(!ev('botAlive().includes(BOT_ID)') && ev('botLifeOut(BOT)'), `Celestine Reef: danach ist die KI mit -3 Leben ausgeschieden`);
  // Chaos bei mir schützt die KI nicht
  start([P[CR], P[PX], P[PN]]); ev('PC.roll = () => 0; S.pc.rolls = 0'); { const p2 = ev('planarRoll()'); await wait(300); await drain(); await p2; await wait(200); await drain(); }
  check(ev('S.pc.reef') === ev('me.id'), `Celestine Reef: mein Chaos schützt mich`);
  ev('BOT.life = 0; botChanged(); commit()'); check(!ev('botAlive().includes(BOT_ID)'), `Celestine Reef: die KI mit 0 Leben scheidet aus, wenn ich geschützt bin`);
  ev('BOT.life = 20; botChanged(); commit()');
  // Pools of Becoming deckt Stairs to Infinity auf: dessen Chaos (oberste Karte zeigen, Phänomen darunter) läuft für die KI und für mich (Nacht 31.12.2026)
  const PB = "Pools of Becoming", ST = "Stairs to Infinity", CA = "Chaotic Aether", FS = "The Fourth Sphere";
  start([P[PB], P[ST], P[PX], P[PN], P[CA], P[FS]], 'BOT_ID'); ev('BOT.turn = 6; S.pc.rolls = 0; S.pc.rollKey = null; PC.roll = () => 0'); await ev('botPlanarRoll()'); await wait(300); await drain();
  check(ev('S.pc.deck.map(p => p.n).join("|")') === [FS, CA, ST, PX, PN].join('|'), `Pools/Stairs (KI): Phänomen unter das Ebenen-Deck (${ev('S.pc.deck.map(p => p.n).join("|")')})`);
  check(!ev('BOT.log ? BOT.log.join("\\n") : ""').includes('bitte von Hand'), `Pools/Stairs (KI): nichts von Hand`);
  start([P[PB], P[ST], P[PX], P[PN], P[CA], P[FS]]); ev('PC.peek = () => true; PC.roll = () => 0; S.pc.rolls = 0'); { const p3 = ev('planarRoll()'); await wait(400); await drain(); await p3; await wait(300); await drain(); }
  check(ev('S.pc.deck.map(p => p.n).join("|")') === [FS, CA, ST, PX, PN].join('|'), `Pools/Stairs (ich): oberste Karte unter das Ebenen-Deck (${ev('S.pc.deck.map(p => p.n).join("|")')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
