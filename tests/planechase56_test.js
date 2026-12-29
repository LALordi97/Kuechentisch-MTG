// Planechase (29.12.2026, Paket 6): Windriddle Palaces im Zug der KI – bleibende Karten auch von oben der Bibliotheken der anderen Spieler (Besitzer bleibt)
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
  const WR = "Windriddle Palaces", PX = "Prahv";
  const isl = () => ev('newCard')({n:'Island', type:'Basic Land — Island', o:'({T}: Add {U}.)', img:null});
  // im Zug der KI: mein oberster Golem wird von der KI gewirkt, gehört weiter mir
  start([P[WR], P[PX]], 'BOT_ID'); w.__g = ev('newCard')({n:'Golem', type:'Artifact Creature — Golem', o:'', mc:'{3}', cmc:3, pw:3, tg:3, img:null});
  ev('S.library.unshift(window.__g); BOT.library.unshift(newCard({n:"Island", type:"Basic Land — Island", o:"", img:null})); botChanged(); commit()');
  for(let i = 0; i < 3; i++){ w.__i = isl(); ev('BOT.bf.push(window.__i)'); } ev('botChanged()');
  const n = ev('withBot("bot", () => botWrForeign(0))');
  const g = ev('BOT.bf.find(x => x.n === "Golem")');
  check(n === 1 && !!g && g.ow && g.ow.id === ev('me.id'), `Windriddle (KI): der Golem von oben meiner Bibliothek kommt unter die Kontrolle der KI, Besitzer bleibe ich (${n})`);
  check(ev('!S.library.some(x => x.n === "Golem")'), 'Windriddle (KI): der Golem ist nicht mehr in meiner Bibliothek');
  ev('withBot("bot", () => { const k = BOT.bf.find(x => x.n === "Golem"); botToZone(k, "gy"); botChanged(); })'); await wait(100);
  check(ev('S.gy.some(x => x.n === "Golem")') && !ev('BOT.gy.some(x => x.n === "Golem")'), 'Windriddle (KI): zerstört geht der Golem in meinen Friedhof');
  // kein Mana: nichts, Karte bleibt oben
  start([P[WR], P[PX]], 'BOT_ID'); w.__g = ev('newCard')({n:'Golem', type:'Artifact Creature — Golem', o:'', mc:'{3}', cmc:3, pw:3, tg:3, img:null}); ev('S.library.unshift(window.__g); commit()');
  check(ev('withBot("bot", () => botWrForeign(0))') === 0 && ev('S.library[0].n') === 'Golem', 'Windriddle (KI): ohne Mana bleibt der Golem oben');
  // ohne Windriddle: nichts
  start([P[PX], P[WR]], 'BOT_ID'); w.__g = ev('newCard')({n:'Golem', type:'Artifact Creature — Golem', o:'', mc:'{3}', cmc:3, pw:3, tg:3, img:null}); ev('S.library.unshift(window.__g); commit()');
  for(let i = 0; i < 3; i++){ w.__i = isl(); ev('BOT.bf.push(window.__i)'); } ev('botChanged()');
  check(ev('withBot("bot", () => botWrForeign(0))') === 0, 'ohne Windriddle: die KI spielt nichts von meiner Bibliothek');
  // in meinem Zug nichts
  start([P[WR], P[PX]]); w.__g = ev('newCard')({n:'Golem', type:'Artifact Creature — Golem', o:'', mc:'{3}', cmc:3, pw:3, tg:3, img:null}); ev('S.library.unshift(window.__g); commit()');
  for(let i = 0; i < 3; i++){ w.__i = isl(); ev('BOT.bf.push(window.__i)'); } ev('botChanged()');
  check(ev('withBot("bot", () => botWrForeign(0))') === 0, 'Windriddle in meinem Zug: die KI spielt nichts');
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
