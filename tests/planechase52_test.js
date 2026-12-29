// Planechase (29.12.2026, Paket 1): Glimmervoid Basin für Zauber der KI – Spontanzauber/Hexerei mit genau einem Ziel wird für jedes andere mögliche Ziel kopiert
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const P = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_planes.json'), 'utf8')).map(([n, type, o]) => [n, {n, type, o, img:null, phen:/Phenomenon/.test(type)}]));
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()'); ev('LOOK.autoPay = false');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  ev('BOTS.bot2 = Object.assign(freshBot(), {active:true, deckName:"Zwei", library:Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""}))}); botChanged()');
  ev('PC.quiet = true');
  const start = deck => { w.__d = deck; ev(`S.bf = []; S.hand = []; S.gy = []; S.ex = []; S.life = 20; S.delayed = []; S.library = Array(20).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); ["bot", "bot2"].forEach(id => { BOTS[id].bf = []; BOTS[id].hand = []; BOTS[id].gy = []; BOTS[id].life = 20; }); TURN = {active:"bot", n:5, starter:me.id, phase:2}; botChanged(); pcStart(window.__d)`); };
  const card = (n, type, o = '', pw, tg) => ev('newCard')({n, type, o, pw, tg, mc:'{1}', cmc:1, img:null});
  const GB = "Glimmervoid Basin", PX = "Prahv";
  const board = () => { w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__o = card('Oger', 'Creature — Ogre', '', 3, 4); w.__e = card('Elf', 'Creature — Elf', '', 1, 1); w.__g = card('Goblin', 'Creature — Goblin', '', 2, 2); w.__h = card('Hüter', 'Creature — Spirit', 'Hexproof', 1, 1);
    ev('S.bf.push(window.__b, window.__o); BOTS.bot.bf.push(window.__e); BOTS.bot2.bf.push(window.__g, window.__h); botChanged(); commit()'); };
  const resolve = (n, o) => { w.__c = ev('newCard')({n, type:'Instant', o, mc:'{R}', cmc:1, img:null}); ev('withBot("bot", () => heurResolve(window.__c))'); };
  // 1. Blitz (any target) unter Glimmervoid: Bär (Original), Elf, Goblin sterben; Oger überlebt; Hüter (Hexproof, fremde KI) nicht; jeder Spieler 3 Schaden
  start([P[GB], P[PX]]); board(); resolve('Lightning Bolt', 'Lightning Bolt deals 3 damage to any target.'); await wait(50);
  check(!ev('S.bf.includes(window.__b)'), 'Blitz: der Bär (Ziel des Originals) stirbt');
  check(ev('S.bf.includes(window.__o)'), 'Blitz: der Oger (4 Widerstand) überlebt die Kopie');
  check(!ev('BOTS.bot.bf.includes(window.__e)') && !ev('BOTS.bot2.bf.includes(window.__g)'), 'Blitz: Elf der KI selbst und Goblin der anderen KI sterben an Kopien');
  check(ev('BOTS.bot2.bf.includes(window.__h)'), 'Blitz: Hexproof-Kreatur der anderen KI bekommt keine Kopie');
  check(ev('S.life') === 17 && ev('BOTS.bot.life') === 17 && ev('BOTS.bot2.life') === 17, `Blitz: jeder Spieler erhält 3 Schaden (${ev('S.life')}/${ev('BOTS.bot.life')}/${ev('BOTS.bot2.life')})`);
  // 2. Murder unter Glimmervoid: alle Kreaturen ausser Hexproof der anderen KI, keine Spieler
  start([P[GB], P[PX]]); board(); resolve('Murder', 'Destroy target creature.'); await wait(50);
  check(ev('S.bf.filter(isCreature).length') === 0, `Murder: meine beiden Kreaturen zerstört (${ev('S.bf.length')})`);
  check(ev('BOTS.bot.bf.length') === 0 && ev('BOTS.bot2.bf.length') === 1, `Murder: Elf und Goblin zerstört, Hüter bleibt (${ev('BOTS.bot.bf.length')}/${ev('BOTS.bot2.bf.length')})`);
  check(ev('S.life') === 20 && ev('BOTS.bot.life') === 20, 'Murder: keine Kopie für Spieler');
  // 3. ohne Glimmervoid: nur das Original
  start([P[PX], P[GB]]); board(); resolve('Lightning Bolt', 'Lightning Bolt deals 3 damage to any target.'); await wait(50);
  check(!ev('S.bf.includes(window.__b)') && ev('BOTS.bot.bf.includes(window.__e)') && ev('S.life') === 20, 'ohne Glimmervoid: nur das Original trifft');
  // 4. Lava Spike (target player) unter Glimmervoid: ich (Original) und Kopien an beide KI
  start([P[GB], P[PX]]); board(); w.__c = ev('newCard')({n:'Lava Spike', type:'Sorcery — Arcane', o:'Lava Spike deals 3 damage to target player or planeswalker.', mc:'{R}', cmc:1, img:null}); ev('withBot("bot", () => heurResolve(window.__c, {face:true}))'); await wait(50);
  check(ev('S.life') === 17 && ev('BOTS.bot.life') === 17 && ev('BOTS.bot2.life') === 17, `Lava Spike: ich und beide KI je 3 Schaden (${ev('S.life')}/${ev('BOTS.bot.life')}/${ev('BOTS.bot2.life')})`);
  check(ev('S.bf.includes(window.__b)'), 'Lava Spike: Kreaturen bleiben');
  // 5. Entscheidung der KI: Murder lohnt sich nicht, wenn die eigenen Kreaturen mehr wert sind
  start([P[GB], P[PX]]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__b)'); w.__x = card('Drache', 'Creature — Dragon', 'Flying', 6, 6); w.__y = card('Riese', 'Creature — Giant', '', 5, 5); ev('BOTS.bot.bf.push(window.__x, window.__y); botChanged()');
  w.__c = ev('newCard')({n:'Murder', type:'Instant', o:'Destroy target creature.', mc:'{1}{B}{B}', cmc:3, img:null});
  check(ev('withBot("bot", () => botGlimmerBad(window.__c, removalOf(window.__c)))') === true, 'KI: Murder unter Glimmervoid wäre schlecht (eigene Kreaturen stärker)');
  ev('BOTS.bot.bf = []; botChanged()');
  check(ev('withBot("bot", () => botGlimmerBad(window.__c, removalOf(window.__c)))') === false, 'KI: ohne eigene Kreaturen lohnt sich Murder');
  start([P[PX], P[GB]]); ev('BOTS.bot.bf.push(window.__x); botChanged()');
  check(ev('withBot("bot", () => botGlimmerBad(window.__c, removalOf(window.__c)))') === false, 'KI: ohne Glimmervoid keine Bedenken');
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
