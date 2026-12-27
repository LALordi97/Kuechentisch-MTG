// Planechase (27.12.2026, Paket 7): The Western Cloud (Schaden an Kreaturen des Beherrschers verhindert; Chaos: drei Schätze, je 1 Schaden an jede Kreatur)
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
  const W = e => ev(`withBot("bot", () => ${e})`), WC = "The Western Cloud";
  w.__p = P[WC]; check(ev('planeAuto(window.__p)'), `${WC} gilt als automatisch`);
  const combat = (atk, blk) => { w.__atk = atk; w.__blk = blk || null; return ev('(() => { const m = new Map(); if(window.__blk) m.set(window.__atk.u, window.__blk); return computeCombat([window.__atk], m); })()'); };
  // mein Zug: mein Bär greift an, der Oger der KI blockt – der Bär überlebt, der Oger nicht geschützt
  start([P[WC], P[PX]]); w.__a = card('Bär', 'Creature — Bear', '', 3, 2); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); ev('S.bf.push(window.__a); BOT.bf.push(window.__k); botChanged(); commit()');
  { const r = combat(w.__a, w.__k); check(r.deadA.length === 0 && r.deadB.length === 1, `Western Cloud (mein Zug): mein Bär überlebt, der Oger stirbt`); }
  // Zug der KI: ihr Oger greift an, mein 4/4 blockt – der Oger überlebt
  start([P[WC], P[PX]], 'BOT_ID'); w.__a = card('Riese', 'Creature — Giant', '', 4, 4); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); ev('S.bf.push(window.__a); BOT.bf.push(window.__k); botChanged(); commit()');
  { const r = combat(w.__k, w.__a); check(r.deadA.length === 0, `Western Cloud (Zug der KI): ihr Oger überlebt den Block`); }
  // Zug der KI: mein Schaden an ihrem Oger wird verhindert
  ev('hitOpponent("bot", {kind:"damage", amount:5, card:window.__k.u, src:"Blitz"})'); await wait(200); await drain();
  check(ev('BOT.bf.includes(window.__k)'), `Western Cloud (Zug der KI): 5 Schaden an ihrem Oger verhindert`);
  // Zug der KI: ihr Chaos tötet meinen Riesen nicht (4 Widerstand), ihre Kreaturen bleiben geschützt
  w.__s = card('Elf', 'Creature — Elf', '', 1, 1); ev('S.bf.push(window.__s); commit()'); w.__p = ev('S.pc.cur');
  W('planeBotFx(window.__p, "create three tapped Treasure tokens. They each deal 1 damage to each creature and each planeswalker")');
  check(ev('S.gy.includes(window.__s)') && ev('BOT.bf.includes(window.__k)'), `Western Cloud KI-Chaos: mein Elf stirbt, ihr Oger nicht`);
  // mein Chaos: drei getappte Schätze, 3 Schaden an jede Kreatur, meine sind geschützt
  start([P[WC], P[PX]]); w.__a = card('Bär', 'Creature — Bear', '', 2, 2); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); ev('S.bf.push(window.__a); BOT.bf.push(window.__k); botChanged(); commit(); PC.roll = () => 0; S.pc.rolls = 0');
  { const pr = ev('planarRoll()'); await pr; await wait(400); await drain(); }
  check(ev('S.bf.filter(c => /Treasure/.test(c.n)).length') === 3 && ev('S.bf.filter(c => /Treasure/.test(c.n)).every(c => c.tap)'), `Western Cloud Chaos: drei getappte Schätze (${ev('S.bf.filter(c => /Treasure/.test(c.n)).length')})`);
  check(ev('S.bf.includes(window.__a)') && !ev('BOT.bf.includes(window.__k)'), `Western Cloud Chaos: mein Bär geschützt, der Oger der KI stirbt`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
