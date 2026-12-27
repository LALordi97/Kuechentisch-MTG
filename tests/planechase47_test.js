// Planechase (27.12.2026, Paket 11): weitere Lücken der KI aus pc_soak.js – Phoenix Nest beim Wechsel, Pin Trading; Kampfplanung mit The Western Cloud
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
  const W = e => ev(`withBot("bot", () => ${e})`);
  // Phoenix Nest im Zug der KI: 4 Schaden an jede Kreatur ohne Fliegen
  start([P[PX], P["Phoenix Nest"]], 'BOT_ID'); w.__a = card('Bär', 'Creature — Bear', '', 2, 2); w.__f = card('Vogel', 'Creature — Bird', 'Flying', 1, 1); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); w.__kf = card('Drache', 'Creature — Dragon', 'Flying', 4, 4);
  ev('S.bf.push(window.__a, window.__f); BOT.bf.push(window.__k, window.__kf); botChanged(); commit()'); w.__p = P["Phoenix Nest"]; w.__c = ev('planeCard(window.__p)');
  W('planeBotEvent({kind:"planeswalkTo", c:window.__c})'); await wait(200); await drain();
  check(ev('S.gy.includes(window.__a)') && ev('S.bf.includes(window.__f)') && !ev('BOT.bf.includes(window.__k)') && ev('BOT.bf.includes(window.__kf)'), `Phoenix Nest: Bär und Oger sterben, die Flieger nicht`);
  // Pin Trading (Phänomen) von der KI aufgedeckt: eine Karte je angelegtem Pin-Token
  start([P[PX]], 'BOT_ID'); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); ev('BOT.bf.push(window.__k); BOT.bf.push(Object.assign(newCard({n:"Pin", type:"Token Enchantment — Aura Pin", o:"", tok:true}), {eq:window.__k.u})); botChanged()');
  { const h = ev('BOT.hand.length'); w.__p = P["Pin Trading"]; W('planeBotFx(window.__p, "draw a card for each pin you are wearing and each Pin token attached to creatures you control")'); check(ev('BOT.hand.length') === h + 1, `Pin Trading: die KI zieht eine Karte`); }
  // Kampfplanung der KI mit The Western Cloud: geschützte Kreaturen sterben nicht
  start([P["The Western Cloud"], P[PX]], 'BOT_ID'); w.__k = card('Wolf', 'Creature — Wolf', '', 2, 2); w.__a = card('Oger', 'Creature — Ogre', '', 3, 3); ev('BOT.bf.push(window.__k); S.bf.push(window.__a); botChanged(); commit()');
  check(ev('blockOutcome(window.__k, window.__a).aDead') === false, `Western Cloud (Zug der KI): blockOutcome – der Wolf der KI stirbt nicht`);
  start([P["The Western Cloud"], P[PX]]); w.__a = card('Wolf', 'Creature — Wolf', '', 2, 2); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); ev('S.bf.push(window.__a); BOT.bf.push(window.__k); botChanged(); commit()');
  check(ev('blockOutcome(window.__a, window.__k).aDead') === false && ev('blockOutcome(window.__a, window.__k).bDead') === false, `Western Cloud (mein Zug): blockOutcome – mein Wolf stirbt nicht`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
