// Planechase (27.12.2026, Zweig nacht/2026-12-27): Zugreihenfolge umkehren (Time Distortion, Temple of Atropos) und zusätzliche Anfangsphase (Temple of Atropos)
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
  const roll = async (r) => { ev(`PC.roll = () => ${r}; S.pc.rolls = 0`); const pr = ev('planarRoll()'); await wait(300); await drain(); const x = await pr; await wait(200); await drain(); return x; };
  const SD = "Sky Deck", MD = "Mojave Desert", KW = "Kerblam! Warehouse", PX = "Prahv", PN = "Panopticon";
  const pickTgt = async (name) => { for(let i = 0; i < 20 && !open(); i++) await wait(100); const b = [...d.querySelectorAll('#modalBox button, #modalBox .card')].find(e => e.textContent.includes(name)); if(b){ b.click(); await wait(100); } return !!b; };
  const W = e => ev(`withBot("bot", () => ${e})`), TD = "Time Distortion", TA = "Temple of Atropos";
  for(const n of [TD, TA]){ w.__p = P[n]; check(ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); }
  // Time Distortion: Phänomen kehrt die Zugreihenfolge um
  start([P[PX], P[TD], P[PN]]); check(!ev('TURN.rev'), `zu Beginn normale Zugreihenfolge`);
  ev('planeswalk()'); await wait(500); await drain(); await wait(300); await drain();
  check(ev('TURN.rev') === true, `Time Distortion: Zugreihenfolge umgekehrt`);
  // advanceTurn: mit drei Spielern geht es rückwärts weiter
  const realT = ev('turnIds'), realA = ev('applyTurn');
  ev('window.turnIds = () => [me.id, "bot", "bot2"]; window.applyTurn = t => { window.__t = t; }');
  ev('TURN = {...TURN, active:me.id, n:5}; advanceTurn()'); check(ev('window.__t.active') === 'bot2' && ev('window.__t.rev') === true && ev('window.__t.n') === 6, `umgekehrt: nach mir kommt KI 2, neue Runde (${ev('JSON.stringify(window.__t)')})`);
  ev('TURN = {...TURN, active:"bot2", n:6}; advanceTurn()'); check(ev('window.__t.active') === 'bot' && ev('window.__t.n') === 6, `umgekehrt: nach KI 2 kommt KI 1`);
  ev('TURN = {...TURN, active:"bot", n:6, rev:false}; advanceTurn()'); check(ev('window.__t.active') === 'bot2', `normal: nach KI 1 kommt KI 2`);
  w.__rt = realT; w.__ra = realA; ev('window.turnIds = window.__rt; window.applyTurn = window.__ra');
  // setTurn behält rev
  ev('setTurn({active:me.id, n:7, starter:me.id, phase:2, rev:true})'); check(ev('TURN.rev') === true, `setTurn übernimmt rev`);
  // Temple of Atropos, Chaos der KI: umkehren und Ebenenwechsel
  start([P[TA], P[PX]], 'BOT_ID'); ev('TURN.rev = false'); w.__p = ev('S.pc.cur');
  W(`planeBotFx(window.__p, "reverse the game's turn order. Then planeswalk")`); await wait(300); await drain();
  check(ev('TURN.rev') === true && ev('S.pc.cur.n') === PX, `Temple KI-Chaos: umgekehrt und Ebenenwechsel (${ev('S.pc.cur.n')})`);
  // Temple of Atropos: zusätzliche Anfangsphase nach meiner zweiten Hauptphase
  start([P[TA], P[PX]]); w.__l = card('Wald', 'Basic Land — Forest'); w.__l.tap = true; ev('S.bf.push(window.__l); TURN.phase = 4; commit()'); const h0 = ev('S.hand.length');
  ev('setTurn({...TURN, phase:5})'); await wait(300); await drain();
  check(!ev('window.__l.tap') && ev('S.hand.length') === h0 + 1, `Temple: nach Hauptphase 2 enttappt und eine Karte gezogen (${ev('S.hand.length') - h0})`);
  ev('setTurn({...TURN, phase:4})'); ev('window.__l.tap = true; setTurn({...TURN, phase:5})'); await wait(300); await drain();
  check(ev('window.__l.tap') && ev('S.hand.length') === h0 + 1, `Temple: nur einmal pro Zug`);
  // KI: zusätzliche Anfangsphase im eigenen Zug
  start([P[TA], P[PX]], 'BOT_ID'); w.__k = card('Insel', 'Basic Land — Island'); w.__k.tap = true; ev('BOT.bf.push(window.__k); botChanged()'); const b0 = ev('BOT.hand.length');
  W('botTemple()'); check(!ev('window.__k.tap') && ev('BOT.hand.length') === b0 + 1, `Temple KI: enttappt und zieht`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
