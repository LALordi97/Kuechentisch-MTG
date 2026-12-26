// Planechase (26.12.2026, Paket 2): Sky Deck, Mojave Desert, Kerblam! Warehouse (ich und die KI)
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
  [SD, MD, KW].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  const pickTgt = async (name) => { for(let i = 0; i < 20 && !open(); i++) await wait(100); const b = [...d.querySelectorAll('#modalBox button, #modalBox .card')].find(e => e.textContent.includes(name)); if(b){ b.click(); await wait(100); } return !!b; };
  // Sky Deck: beim Wechsel Glasmarke auf den Krug der KI, Chaos: Glasmarke auf meinen Stein; beim Wegwechseln zerstört
  start([P[PX], P[SD], P[PN]]); w.__s = card('Stein', 'Artifact', ''); w.__k = card('Krug', 'Artifact', ''); ev('S.bf.push(window.__s); BOT.bf.push(window.__k); botChanged(); commit()');
  ev('planeswalk()'); await wait(300); { const ok = await pickTgt('Krug'); await wait(300); await drain(); check(ok && ev('!!window.__k.glass'), `Sky Deck: Glasmarke auf dem Krug der KI`); }
  ev('PC.roll = () => 0; S.pc.rolls = 0'); { const pr = ev('planarRoll()'); const ok = await pickTgt('Stein'); await wait(300); await drain(); await pr; check(ok && ev('!!window.__s.glass'), `Sky Deck Chaos: Glasmarke auf meinem Stein`); }
  await roll(1); await wait(300); await drain(); await wait(200); await drain();
  check(!ev('S.bf.includes(window.__s)') && !ev('BOT.bf.includes(window.__k)') && ev('S.pc.cur.n') === PN, `Sky Deck: beim Wegwechseln beide zerstört`);
  // Mojave Desert: ich hole eine Wüste und ein Standardland (Schlange), die KI zwei Inseln
  start([P[PX], P[MD], P[PN]]); w.__dz = card('Sandgrube', 'Land — Desert', ''); ev('S.library.push(window.__dz); commit()');
  ev('planeswalk()'); for(let i = 0; i < 20 && !(open() && /Wüsten/.test($('#modalBox').textContent)); i++) await wait(100);
  await clickCard('Sandgrube'); await wait(60); await clickCard('Swamp'); await wait(60); await click('Fertig'); await wait(400); await drain(); await wait(200); await drain();
  check(ev('S.bf.includes(window.__dz) && window.__dz.tap') && ev('S.bf.filter(x => x.n === "Swamp" && x.tap).length') === 1, `Mojave Desert: Wüste und Sumpf getappt im Spiel`);
  check(ev('S.bf.filter(x => x.tok && /Snake/.test(x.n + x.type)).length') === 1, `Mojave Desert: Schlange für die Wüste`);
  check(ev('BOT.bf.filter(x => x.n === "Island" && x.tap).length') === 2, `Mojave Desert: die KI holt zwei Inseln`);
  { const s0 = ev('S.bf.filter(x => x.tok && /Snake/.test(x.n + x.type)).length'); await roll(0); await wait(300); await drain();
    check(ev('S.bf.filter(x => x.tok && /Snake/.test(x.n + x.type)).length') === s0 + 2 && ev('S.bf.filter(x => x.tok && /Snake/.test(x.n + x.type)).every(x => kwHas(x, "deathtouch"))'), `Mojave Desert Chaos: 1 + 1 Wüstentyp = 2 Schlangen mit Todesberührung`); }
  // Kerblam! Warehouse: Chaos gibt meinen Nichtkreatur-Artefakten die Fähigkeit bis zu meinem nächsten Zug
  start([P[KW], P[PX]]); w.__s = card('Stein', 'Artifact', ''); w.__a = card('Golem', 'Artifact Creature — Golem', '', 2, 2); ev('S.bf.push(window.__s, window.__a); commit()');
  await roll(0); await wait(200); await drain();
  check(ev('grantedActs(window.__s).some(g => /Flip a coin/.test(g.text))') && !ev('grantedActs(window.__a).some(g => /Flip a coin/.test(g.text))'), `Kerblam!: der Stein hat die Fähigkeit, der Golem nicht`);
  ev('TURN = {active:BOT_ID, n:5, starter:me.id, phase:2}'); check(ev('grantedActs(window.__s).some(g => /Flip a coin/.test(g.text))'), `Kerblam!: im Zug der KI noch da`);
  ev('TURN = {active:me.id, n:6, starter:me.id, phase:2}'); check(!ev('grantedActs(window.__s).some(g => /Flip a coin/.test(g.text))'), `Kerblam!: in meinem nächsten Zug weg`);
  // KI: Sky Deck – Wechsel im Zug der KI legt eine Glasmarke auf meinen Stein, Wegwechseln zerstört ihn
  start([P[PX], P[SD], P[PN]], 'BOT_ID'); w.__s = card('Stein', 'Artifact', ''); ev('S.bf.push(window.__s); commit()'); ev('planeswalk()'); await wait(300);
  check(ev('!!window.__s.glass'), `KI: Sky Deck – Glasmarke auf meinem Stein`); ev('planeswalk()'); await wait(300); await drain();
  check(!ev('S.bf.includes(window.__s)'), `KI: Sky Deck – beim Wegwechseln zerstört`);
  start([P[MD], P[PX]], 'BOT_ID'); w.__c = ev('S.pc.cur'); ev('withBot("bot", () => planeBotFx(window.__c, "create X 1/1 black Snake creature token with deathtouch, where X is 1 plus the number of nonbasic land types among lands that player controls"))');
  check(ev('BOT.bf.filter(x => /Snake/.test(x.n + x.type)).length') === 1, `KI: Mojave Desert Chaos – eine Schlange`);
  // Dalek Intensive Care: Bär verbannen → 3/3 Dalek mit Bedrohlichkeit und Eile; Chaos: der Dalek fügt dem Oger der KI 3 Schaden zu
  w.__p = P["Dalek Intensive Care"]; check(ev('planeAuto(window.__p)'), `Dalek Intensive Care gilt als automatisch`);
  start([P[PX], P["Dalek Intensive Care"], P[PN]]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); ev('S.bf.push(window.__b); BOT.bf.push(window.__k); botChanged(); commit()');
  ev('planeswalk()'); for(let i = 0; i < 20 && !(open() && /Nicht-Dalek/.test($('#modalBox').textContent)); i++) await wait(100); await clickCard('Bär'); await wait(300); await drain();
  { const dk = 'S.bf.find(x => x.tok && /Dalek/.test(x.n + x.type))'; check(ev('S.ex.includes(window.__b)') && ev(`!!${dk}`) && ev(`kwHas(${dk}, "haste") && kwHas(${dk}, "menace")`), `Dalek Intensive Care: Bär verbannt, Dalek mit Eile und Bedrohlichkeit`);
    ev('PC.roll = () => 0; S.pc.rolls = 0'); const pr = ev('planarRoll()'); await pickTgt('Dalek'); await wait(200); await pickTgt('Oger'); await wait(300); await drain(); await pr; await wait(200); await drain();
    check(!ev('BOT.bf.includes(window.__k)'), `Dalek Intensive Care Chaos: der Oger stirbt (${ev('window.__k.dmg || 0')})`); }
  // Cliffside Market: Lebenstausch mit der KI; Chaos: mein Stein gegen den Krug der KI
  w.__p = P["Cliffside Market"]; check(ev('planeAuto(window.__p)'), `Cliffside Market gilt als automatisch`);
  start([P[PX], P["Cliffside Market"], P[PN]]); ev('S.life = 5; BOT.life = 30; botChanged(); commit()');
  ev('planeswalk()'); for(let i = 0; i < 20 && !(open() && /exchange life totals/.test($('#modalBox').textContent)); i++) await wait(100); await click('Ja');
  for(let i = 0; i < 20 && !(open() && /Lebenspunkte tauschen/.test($('#modalBox').textContent)); i++) await wait(100);
  { const nm = "Test ("; await pickTgt(nm); await wait(300); await drain(); check(ev('S.life') === 30 && ev('BOT.life') === 5, `Cliffside Market: Leben getauscht (${ev('S.life')}/${ev('BOT.life')})`); }
  w.__s = card('Stein', 'Artifact', ''); w.__k = card('Krug', 'Artifact', ''); ev('S.bf.push(window.__s); BOT.bf.push(window.__k); botChanged(); commit()');
  ev('PC.roll = () => 0; S.pc.rolls = 0'); { const pr = ev('planarRoll()'); for(let i = 0; i < 20 && !(open() && /tauschst du/.test($('#modalBox').textContent)); i++) await wait(100);
    await clickCard('Stein'); await wait(200); await pickTgt('Krug'); await wait(500); await drain(); await pr; await wait(300); await drain();
    check(ev('S.bf.some(x => x.n === "Krug")') && ev('BOT.bf.some(x => x.n === "Stein")'), `Cliffside Market Chaos: Stein gegen Krug getauscht`); }
  // TARDIS Bay: der erste Zauber mit Manawert 2+ in meinem Zug hat Cascade, der zweite nicht; die KI in ihrem Zug ebenso
  w.__p = P["TARDIS Bay"]; check(ev('planeAuto(window.__p)'), `TARDIS Bay gilt als automatisch`);
  start([P["TARDIS Bay"], P[PX]]); { const mk = (n, cmc) => { const c = card(n, 'Sorcery', ''); c.cmc = cmc; return c; }; w.__a = mk('Klein', 1); w.__b = mk('Gross', 3); w.__c = mk('Mittel', 2);
    ev('tardisMark(window.__a)'); ev('tardisMark(window.__b)'); ev('tardisMark(window.__c)');
    check(ev('cascadeN(window.__a)') === 0 && ev('cascadeN(window.__b)') === 1 && ev('cascadeN(window.__c)') === 0, `TARDIS Bay: nur der erste Zauber mit Manawert 2+ hat Cascade`);
    ev('TURN = {active:BOT_ID, n:5, starter:me.id, phase:2}'); w.__d = mk('KI-Zauber', 4); w.__e = mk('Meiner', 4); ev('tardisMark(window.__e)'); check(ev('cascadeN(window.__e)') === 0, `TARDIS Bay: im Zug der KI nicht für mich`);
    ev('withBot("bot", () => tardisMark(window.__d, true))'); check(ev('cascadeN(window.__d)') === 1, `TARDIS Bay: die KI hat in ihrem Zug Cascade`); }
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
