// Planechase (24.12.2026): The Wilds (Chaos: Opfern, Food), Antarctic Research Base (Chaos: Marken je Artefakt, Pflanze), Furnace Layer (zufälliger Spieler wirft ab) für mich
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
  ['The Wilds', 'Antarctic Research Base', 'Furnace Layer'].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  const foods = () => ev('S.bf.filter(c => c.n === "Food").length');
  // The Wilds: Chaos – die KI opfert eine Kreatur mit Widerstandskraft 4 → zwei Food
  start([P['The Wilds'], P['The Fourth Sphere']]); ev('S.bf = S.bf.filter(c => c.n !== "Food")');
  ev('BOT.bf.push(newCard({n:"Mauer", type:"Creature — Wall", o:"", pw:0, tg:5, mc:"{1}", cmc:1}))');
  await rollPick(async () => { await click('KI'); });
  check(ev('BOT.bf.filter(isCreature).length') === 0 && foods() === 2, `The Wilds: KI opfert die Mauer (WK 5), zwei Food (${foods()})`);
  // The Wilds: KI mit kleiner Kreatur → ein Food
  start([P['The Wilds'], P['The Fourth Sphere']]); ev('S.bf = S.bf.filter(c => c.n !== "Food")');
  ev('BOT.bf.push(newCard({n:"Elf", type:"Creature — Elf", o:"", pw:1, tg:1, mc:"{G}", cmc:1}))');
  await rollPick(async () => { await click('KI'); });
  check(foods() === 1, `The Wilds: KI opfert den Elf (WK 1), ein Food (${foods()})`);
  // The Wilds: KI ohne Kreatur → kein Food
  start([P['The Wilds'], P['The Fourth Sphere']]); ev('S.bf = S.bf.filter(c => c.n !== "Food")');
  await rollPick(async () => { await click('KI'); });
  check(foods() === 0, `The Wilds: KI ohne Kreatur – kein Food (${foods()})`);
  // Antarctic Research Base: Chaos – zwei Artefakte → zwei Marken, wird Pflanze
  start([P['Antarctic Research Base'], P['The Fourth Sphere']]);
  w.__a = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf = S.bf.filter(c => !/Clue/.test(c.n)); S.bf.push(window.__a, newCard({n:"Stein", type:"Artifact", o:""}), newCard({n:"Stein2", type:"Artifact", o:""})); commit()');
  await rollPick(async () => { await clickCard('Bär'); });
  check(ev('power(window.__a)') === 4 && ev('typeMatch(window.__a, "Plant")'), `Antarctic: Bär 4/4 und Pflanze (${ev('power(window.__a)')}, ${ev('window.__a.type')})`);
  // Furnace Layer: zufällig die KI – sie wirft ein Land ab und verliert 3 Leben
  start([P['The Fourth Sphere'], P['Furnace Layer']]);
  ev('BOT.hand = [newCard({n:"Insel", type:"Basic Land — Island", o:""}), newCard({n:"Opt", type:"Instant", o:"", mc:"{U}", cmc:1})]'); ev('Math.__r = Math.random; Math.random = () => 0.99');
  await (async () => { const pr = ev('planeswalk()'); await wait(300); await drain(); await pr; await wait(150); await drain(); })();
  ev('Math.random = Math.__r');
  check(ev('S.pc.cur.n') === 'Furnace Layer' && ev('BOT.hand.length') === 1 && ev('BOT.life') === (ev('BOT.hand[0].n') === 'Opt' ? 17 : 20), `Furnace Layer: KI wirft genau eine Karte ab (Land → 3 Leben) (${ev('BOT.hand.length')}, ${ev('BOT.life')})`);
  // Furnace Layer: zufällig ich – ich werfe eine Nichtland-Karte ab, kein Lebensverlust
  start([P['Furnace Layer'], P['The Fourth Sphere']]);
  ev('S.hand = [newCard({n:"Opt", type:"Instant", o:"", mc:"{U}", cmc:1})]'); ev('Math.__r = Math.random; Math.random = () => 0');
  w.__e = {kind:'phase', phase:'upkeep', mine:true}; ev('abilEvent(window.__e)'); await wait(250); await clickCard('Opt'); await click('OK'); await wait(100); await drain(); ev('Math.random = Math.__r');
  check(ev('S.hand.length') === 0 && ev('S.life') === 20, `Furnace Layer: ich werfe Opt ab, keine 3 Leben (${ev('S.hand.length')}, ${ev('S.life')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
