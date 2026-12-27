// Planechase (27.12.2026, Paket 1): Raven's Run (Chaos für mich), Mondassian Colony Ship (Angriff, Chaos; auch KI), Amy's Home (Suspend, Zeitreise)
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
  const RR = "Raven's Run", MC = "Mondassian Colony Ship";
  for(const n of [RR, MC]){ w.__p = P[n]; check(ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); }
  // Raven's Run: Chaos – 1, 2, 3 -1/-1-Marken auf drei verschiedene Kreaturen
  start([P[RR], P[PX]]); w.__a = card('Riese', 'Creature — Giant', '', 6, 6); w.__b = card('Oger', 'Creature — Ogre', '', 4, 4); w.__k = card('Troll', 'Creature — Troll', '', 5, 5);
  ev('S.bf.push(window.__a); BOT.bf.push(window.__b, window.__k); botChanged(); commit(); PC.roll = () => 0; S.pc.rolls = 0');
  { const pr = ev('planarRoll()'); await pickTgt('Riese'); await wait(100); await pickTgt('Oger'); await wait(100); await pickTgt('Troll'); await pr; await wait(300); await drain(); }
  check(ev('tough(window.__a)') === 5, `Raven's Run: Riese hat eine -1/-1-Marke (${ev('tough(window.__a)')})`);
  check(ev('withBot("bot", () => tough(window.__b))') === 2, `Raven's Run: Oger der KI hat zwei -1/-1-Marken (${ev('withBot("bot", () => tough(window.__b))')})`);
  check(ev('withBot("bot", () => tough(window.__k))') === 2, `Raven's Run: Troll der KI hat drei -1/-1-Marken (${ev('withBot("bot", () => tough(window.__k))')})`);
  // Mondassian Colony Ship: angreifende Kreatur +1/+1 je anderer Kreatur mit gemeinsamem Typ
  start([P[MC], P[PX]]); w.__e1 = card('Elf A', 'Creature — Elf Warrior', '', 1, 1); w.__e2 = card('Elf B', 'Creature — Elf Druid', '', 1, 1); w.__g = card('Goblin', 'Creature — Goblin', '', 1, 1);
  ev('S.bf.push(window.__e1, window.__e2, window.__g); commit()');
  await mineEv({kind:'attack', c:w.__e1, first:true}); await mineEv({kind:'attack', c:w.__g, first:false});
  check(ev('power(window.__e1)') === 2 && ev('tough(window.__e1)') === 2, `Colony Ship: Elf A greift an, +1/+1 (${ev('power(window.__e1)')}/${ev('tough(window.__e1)')})`);
  check(ev('power(window.__g)') === 1, `Colony Ship: Goblin ohne Verwandte bleibt 1/1 (${ev('power(window.__g)')})`);
  // Chaos: Kreatur der KI wird verdeckt zur 2/2 Cyberman-Artefaktkreatur
  w.__k = card('Drache', 'Creature — Dragon', 'Flying', 6, 6); ev('BOT.bf.push(window.__k); botChanged(); commit(); PC.roll = () => 0; S.pc.rolls = 0');
  { const pr = ev('planarRoll()'); await pickTgt('Drache'); await pr; await wait(300); await drain(); }
  check(ev('window.__k.mfd') && /Cyberman/.test(ev('window.__k.type')) && ev('withBot("bot", () => power(window.__k))') === 2, `Colony Ship Chaos: der Drache der KI ist ein verdeckter 2/2 Cyberman (${ev('window.__k.type')})`);
  // KI: im Zug der KI pumpt ihr Angreifer; Chaos der KI macht meine grösste Bedrohung zum Cyberman
  start([P[MC], P[PX]], 'BOT_ID'); w.__b1 = card('Zombie A', 'Creature — Zombie', '', 2, 2); w.__b2 = card('Zombie B', 'Creature — Zombie', '', 2, 2); w.__b3 = card('Zombie C', 'Creature — Zombie Knight', '', 2, 2);
  ev('BOT.bf.push(window.__b1, window.__b2, window.__b3); botChanged()'); ev('withBot("bot", () => botTrig("attack", {c:window.__b1, atk:[window.__b1], victim:me.id}))');
  check(ev('withBot("bot", () => power(window.__b1))') === 4, `KI: Colony Ship – Zombie A greift an, +2/+2 (${ev('withBot("bot", () => power(window.__b1))')})`);
  w.__a = card('Riese', 'Creature — Giant', '', 7, 7); ev('S.bf.push(window.__a); commit()'); w.__p = P[MC];
  ev('withBot("bot", () => planeBotFx(window.__p, "turn target creature face down. It becomes a 2/2 Cyberman artifact creature."))');
  check(ev('window.__a.mfd') && ev('power(window.__a)') === 2, `KI-Chaos: mein Riese wird ein verdeckter 2/2 Cyberman (${ev('power(window.__a)')})`);
  // Amy's Home: beim Wechsel eine Nichtland-Karte mit Zeitmarken (= Manawert) aussetzen; Chaos: Zeitreise
  w.__p = P["Amy's Home"]; check(ev('planeAuto(window.__p)'), `Amy's Home gilt als automatisch`);
  start([P[PX], P["Amy's Home"]]); w.__s = card('Zauber', 'Sorcery', 'Draw a card.'); w.__s.cmc = 3; ev('S.hand.push(window.__s); commit()');
  ev('planeswalk()'); await pickTgt('Zauber'); for(let i = 0; i < 10 && open(); i++){ if(!(await click('Fertig'))) break; } await wait(300); await drain();
  check(ev('S.ex.includes(window.__s)') && ev('window.__s.suspended') && ev('window.__s.time') === 3, `Amy's Home: Zauber ausgesetzt mit 3 Zeitmarken (${ev('window.__s.time')})`);
  ev('PC.roll = () => 0; S.pc.rolls = 0'); { const pr = ev('planarRoll()'); for(let i = 0; i < 20 && !(open() && /Zeitreise/.test($('#modalBox').textContent)); i++) await wait(100); await click('−1'); await pr; await wait(300); await drain(); }
  check(ev('window.__s.time') === 2, `Amy's Home Chaos: Zeitreise nimmt eine Zeitmarke weg (${ev('window.__s.time')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
