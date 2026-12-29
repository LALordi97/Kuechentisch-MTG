// Planechase (29.12.2026, Paket 5): Raiders' Allegiance für mich und die KI – Punktmarken und Piraten zu Beginn der zweiten Hauptphase, Treasure und Karten beim Wegwechseln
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
  const start = (deck, act = 'me.id') => { w.__d = deck; ev(`S.bf = []; S.hand = []; S.gy = []; S.life = 20; S.pool = emptyPoolObj(); S.library = Array(20).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.life = 20; BOT.library = Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""})); TURN = {active:${act}, n:5, starter:me.id, phase:2}; botChanged(); pcStart(window.__d)`); };
  const card = (n, type, o = '', pw, tg) => ev('newCard')({n, type, o, pw, tg, mc:'{1}', cmc:1, img:null});
  const clickCard = async (name) => { const el = [...d.querySelectorAll('#modalBox .card')].find(e => !name || e.textContent.includes(name)); if(el){ el.click(); await wait(60); } return !!el; };
  const waitFor = async re => { for(let i = 0; i < 25 && !(open() && re.test($('#modalBox').textContent)); i++) await wait(100); };
  const RA = "Raiders' Allegiance", PX = "Prahv", FS = "The Fourth Sphere";
  w.__p = P[RA]; check(!!P[RA] && ev('planeAuto(window.__p)'), `${RA} gilt als automatisch`);
  // ich: Kampfschaden an die KI → zu Beginn der zweiten Hauptphase 1 Punktmarke und ein Pirat mit Menace
  start([P[RA], P[PX]]); w.__a = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__a); delete S.cdHit; S.pts = 0; BOT.pts = 0; TURN.phase = 3; commit()');
  ev('combatHitEvents([{a:window.__a, amount:2}], "bot")'); ev('setPhase(4)'); for(let i = 0; i < 20 && !open(); i++) await wait(50); await drain(); await wait(400); await drain();
  check(ev('S.pts') === 1, `Raid: eine Punktmarke für mich (${ev('S.pts')})`);
  check(ev('S.bf.filter(x => x.tok && typeMatch(x, "Pirate") && kwHas(x, "menace")).length') === 1, `Raid: ein 2/2-Pirat mit Menace (${ev('S.bf.map(x => x.n).join(", ")')})`);
  // Wegwechseln: ich habe die meisten Punktmarken → drei Treasure, drei Karten; danach alle Marken weg
  { const h0 = ev('S.hand.length'); ev('planeswalk()'); await wait(600); await drain(); await wait(300); await drain();
    check(ev('S.hand.length') === h0 + 3 && ev('S.bf.filter(x => x.tok && /Treasure/.test(x.type || x.n)).length') === 3, `Wegwechseln: drei Karten und drei Treasure für mich (Hand +${ev('S.hand.length') - h0})`);
    check(ev('S.pts') === 0 && ev('BOT.hand.length') === 0, 'Wegwechseln: Punktmarken weg, die KI (0 Marken) bekommt nichts'); }
  // ohne Kampfschaden: keine Marke, kein Pirat
  start([P[RA], P[PX]]); ev('delete S.cdHit; S.pts = 0; TURN.phase = 3; commit()'); ev('setPhase(4)'); await wait(500); await drain(); await wait(200); await drain();
  check(!ev('S.pts') && ev('S.bf.length') === 0, 'Raid ohne Kampfschaden: nichts');
  // KI im eigenen Zug: Kampfschaden an mich → Marke und Pirat; Gleichstand beim Wegwechseln → beide erhalten Treasure und Karten
  start([P[RA], P[PX]], 'BOT_ID'); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); ev('BOT.bf.push(window.__k); BOT.hand = []; S.pts = 1; BOT.pts = 0; delete BOT.cdHit; botChanged()');
  ev('withBot("bot", () => { botHits([{a:window.__k, amount:3}], me.id); botTrig("main2", {}); })');
  check(ev('BOT.pts') === 1 && ev('BOT.bf.filter(x => typeMatch(x, "Pirate") && kwHas(x, "menace")).length') === 1, `Raid (KI): Punktmarke und Pirat für die KI (${ev('BOT.pts')})`);
  { const h0 = ev('S.hand.length'), b0 = ev('BOT.hand.length'); const pr = ev('withBot("bot", () => planeswalk())'); await wait(600); await drain(); await pr; await wait(300); await drain();
    check(ev('S.hand.length') === h0 + 3 && ev('BOT.hand.length') === b0 + 3, `Wegwechseln (KI): Gleichstand 1:1 – beide ziehen drei (${ev('S.hand.length') - h0}/${ev('BOT.hand.length') - b0})`);
    check(ev('BOT.bf.filter(x => /Treasure/.test(x.type || x.n)).length') === 3 && !ev('S.pts') && !ev('BOT.pts'), 'Wegwechseln (KI): drei Treasure für die KI, alle Marken weg'); }
  // Chaos für mich: Wuchern je Pirat (ein Pirat, Bär mit einer +1/+1-Marke → zwei Marken)
  start([P[RA], P[PX]]); w.__a = card('Bär', 'Creature — Bear', '', 2, 2); w.__a.c = 1; w.__a.cn = '+1/+1'; w.__q = card('Pirat', 'Creature — Human Pirate', '', 2, 2); ev('S.bf.push(window.__a, window.__q); commit()');
  ev('PC.roll = () => 0; S.pc.rolls = 0'); { const pr = ev('planarRoll()'); for(let i = 0; i < 30; i++){ await wait(80); if(open()){ const b = [...d.querySelectorAll('#modalBox .card')].find(e => e.textContent.includes('Bär')); if(b && !b.classList.contains('picked')) { b.click(); await wait(40); } if(!(await click('Fertig')) && !(await click('Wuchern')) && !(await click('OK')) && !(await click('Weiter'))) await click('Ja'); } } await pr; await wait(200); await drain(); }
  check(ev('window.__a.c') === 2, `Chaos: Wuchern einmal für den einen Piraten (Marken ${ev('window.__a.c')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
