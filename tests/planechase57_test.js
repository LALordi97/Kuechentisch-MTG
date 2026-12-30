// Planechase (Nacht 30.12.2026): mehrere Ebenen gleichzeitig – Spatial Merging, Fractured Realities (Auslöser doppelt), Norn's Seedcore (zusätzliche Ebene); Chaos auf allen Ebenen, Wegwechseln von allen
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
  const names = () => ev('planeActive().map(c => c.n).join(", ")');
  const goats = (z = 'S') => ev(`${z}.bf.filter(x => x.tok && /Goat/.test(x.n + x.type)).length`);
  const SM = "Spatial Merging", FR = "Fractured Realities", NS = "Norn's Seedcore", PX = "Prahv", GM = "Goldmeadow", FS = "Fields of Summer", CA = "Chaotic Aether";
  for(const n of [SM, FR, NS]){ w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); }
  // Spatial Merging: zwei Ebenen, das Phänomen dazwischen kommt unter das Deck
  start([P[PX], P[SM], P[CA], P[GM], P[FS]]); check(names() === PX, `Start auf ${PX}`);
  ev('planeswalk()'); await wait(800); await drain(); await wait(300); await drain();
  check(names() === `${GM}, ${FS}`, `Spatial Merging: gleichzeitig auf ${GM} und ${FS} (${names()})`);
  check(ev('S.pc.deck.map(p => p.n).includes("Spatial Merging")') && ev('S.pc.deck.map(p => p.n).includes("Chaotic Aether")'), 'Spatial Merging und das übersprungene Phänomen liegen im Ebenen-Deck');
  ev('PC.roll = () => 0; planarRoll()'); await wait(600); await drain(); await wait(300); await drain();
  check(goats() === 1 && ev('S.life') === 30, `Chaos auf beiden Ebenen: eine Ziege (${goats()}) und 10 Leben (${ev('S.life')})`);
  ev('PC.roll = () => 1; planarRoll()'); await wait(600); await drain(); await wait(300); await drain();
  check(ev('planeActive().length') === 1 && !/Goldmeadow|Fields of Summer/.test(names()), `Ebenenwechsel verlässt beide Ebenen (jetzt ${names()})`);
  check(ev('S.pc.deck.filter(p => p.n === "Goldmeadow" || p.n === "Fields of Summer").length') === 2, 'beide Ebenen zurück im Ebenen-Deck');
  // Fractured Realities: Chaos-Auslöser doppelt
  start([P[PX], P[FR], P[GM], P[FS]]); ev('planeswalk()'); await wait(800); await drain(); await wait(300); await drain();
  check(names() === `${GM}, ${FS}`, `Fractured Realities: auf ${GM} und ${FS} (${names()})`);
  ev('PC.roll = () => 0; planarRoll()'); await wait(800); await drain(); await wait(300); await drain(); await wait(300); await drain();
  check(goats() === 2 && ev('S.life') === 40, `Fractured Realities: Chaos doppelt – zwei Ziegen (${goats()}), 20 Leben (${ev('S.life')})`);
  // Fractured Realities: auch die übrigen Auslöser doppelt (Fields of Summer: Zauber → 2 Leben, zweimal)
  ev('S.life = 20; window.__z = newCard({n:"Testzauber", type:"Sorcery", o:"You gain 1 life.", mc:"{0}", cmc:0}); S.hand.push(window.__z); commit()'); ev('play(window.__z.u)'); await wait(600); await drain(); await wait(300); await drain(); await wait(300); await drain();
  check(ev('S.life') === 24, `Fractured Realities: Fields of Summer löst bei meinem Zauber zweimal aus (Leben ${ev('S.life')}, erwartet 24: zweimal 2 Leben)`);
  { ev('BOT.life = 20; TURN.active = BOT_ID; window.__y = newCard({n:"KI-Zauber", type:"Sorcery", o:"You gain 1 life.", mc:"{0}", cmc:0})'); ev('withBot("bot", () => { BOT.hand.push(window.__y); castFromHand(window.__y, {srcs:[], life:0}); heurResolve(window.__y); })'); await wait(400); await drain(); }
  check(ev('BOT.life') === 25, `Fractured Realities: Fields of Summer bei einem Zauber der KI zweimal (KI-Leben ${ev('BOT.life')}, erwartet 25)`);
  // Norn's Seedcore: beim Hinwechseln Chaos → eine Ebene dazu, ohne wegzuwechseln
  start([P[PX], P[NS], P[CA], P[GM], P[FS]]); ev('planeswalk()'); await wait(800); await drain(); await wait(300); await drain();
  check(names() === `${NS}, ${GM}`, `Norn's Seedcore: zusätzlich auf ${GM} (${names()})`);
  ev('PC.roll = () => 0; planarRoll()'); await wait(800); await drain(); await wait(300); await drain();
  check(names() === `${NS}, ${GM}, ${FS}` && goats() === 1, `Seedcore-Chaos: dazu ${FS}, Goldmeadow-Chaos gibt eine Ziege (${names()}; Ziegen ${goats()})`);
  // im Zug der KI: Spatial Merging, dann Chaos für beide Ebenen
  start([P[PX], P[SM], P[GM], P[FS]], 'BOT_ID'); { const pr = ev('withBot("bot", () => planeswalk())'); await wait(500); await drain(); await pr; }
  check(names() === `${GM}, ${FS}`, `KI: Spatial Merging – auf ${GM} und ${FS} (${names()})`);
  { ev('PC.roll = () => 0'); const pr = ev('withBot("bot", () => { BOT.turn = 5; S.pc.rollKey = null; S.pc.rolls = 0; return botPlanarRoll(); })'); await wait(500); await drain(); await pr; await wait(200); }
  check(goats('BOT') === 1 && ev('BOT.life') === 30, `KI: Chaos auf beiden Ebenen – Ziege (${goats('BOT')}), 10 Leben (${ev('BOT.life')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
