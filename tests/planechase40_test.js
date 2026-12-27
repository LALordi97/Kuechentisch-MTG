// Planechase (27.12.2026, Paket 5): Kessig (nur Werwölfe machen Kampfschaden; Chaos macht Werwölfe), The Great Forest (Kampfschaden = Widerstandskraft)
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
  for(const n of ["Kessig", "The Great Forest"]){ w.__p = P[n]; check(ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); }
  const combat = (atk, blk) => { w.__atk = atk; w.__blk = blk || null; return ev('(() => { const m = new Map(); if(window.__blk) m.set(window.__atk.u, window.__blk); return computeCombat([window.__atk], m); })()'); };
  // Kessig: mein Bär (kein Werwolf) macht keinen Kampfschaden, ein Werwolf schon
  start([P["Kessig"], P[PX]]); w.__a = card('Bär', 'Creature — Bear', '', 3, 3); w.__ww = card('Wolf', 'Creature — Human Werewolf', '', 2, 2); ev('S.bf.push(window.__a, window.__ww); commit()');
  check(combat(w.__a).dmg === 0, `Kessig: Bär ungeblockt – kein Schaden`);
  check(combat(w.__ww).dmg === 2, `Kessig: Werwolf ungeblockt – 2 Schaden`);
  w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); ev('BOT.bf.push(window.__k); botChanged()');
  { const r = combat(w.__ww, w.__k); check(r.deadA.length === 0 && r.deadB.length === 0, `Kessig: der Oger der KI (kein Werwolf) tötet den Werwolf nicht`); }
  // Chaos: +2/+2, Trampelschaden, Werwolf bis Zugende → Bär trifft für 5
  ev('PC.roll = () => 0; S.pc.rolls = 0'); { const pr = ev('planarRoll()'); await pr; await wait(300); await drain(); }
  check(ev('typeMatch(window.__a, "Werewolf")') && ev('power(window.__a)') === 5, `Kessig Chaos: Bär ist ein 5/5-Werwolf (${ev('window.__a.type')})`);
  check(combat(w.__a).dmg === 5, `Kessig Chaos: Bär trifft jetzt für 5`);
  ev('clearPumps()'); check(!ev('typeMatch(window.__a, "Werewolf")') && ev('window.__a.type') === 'Creature — Bear', `Kessig: am Zugende wieder ein Bär (${ev('window.__a.type')})`);
  // KI-Chaos: ihre Kreaturen werden Werwölfe (machen dann Schaden), am Ende ihres Zuges nicht mehr
  w.__p = ev('S.pc.cur'); W('planeBotFx(window.__p, "each creature you control gets +2/+2, gains trample, and becomes a Werewolf in addition to its other types until end of turn")');
  check(W('typeMatch(window.__k, "Werewolf")') && W('power(window.__k)') === 5, `Kessig KI-Chaos: Oger ist ein 5/5-Werwolf`);
  W('botClearEot()'); check(!W('typeMatch(window.__k, "Werewolf")') && W('power(window.__k)') === 3, `Kessig KI: am Zugende wieder ein 3/3-Oger`);
  // The Great Forest: Kampfschaden in Höhe der Widerstandskraft
  start([P["The Great Forest"], P[PX]]); w.__m = card('Mauer', 'Creature — Wall', '', 1, 4); w.__k = card('Oger', 'Creature — Ogre', '', 3, 2); ev('S.bf.push(window.__m); BOT.bf.push(window.__k); botChanged(); commit()');
  check(combat(w.__m).dmg === 4, `Great Forest: 1/4 trifft für 4`);
  { const r = combat(w.__m, w.__k); check(r.deadB.length === 1 && r.deadA.length === 0, `Great Forest: der 3/2-Oger stirbt, die Mauer überlebt (2 Schaden an 4 Widerstand)`); }
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
