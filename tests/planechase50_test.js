// Planechase (28.12.2026, Paket 3): Windriddle Palaces für mich – oberste Karten offen, Länder und Zauber von oben jeder Bibliothek (Karten der KI bleiben ihr Eigentum)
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
  const start = (deck, act = 'me.id') => { w.__d = deck; ev(`S.bf = []; S.hand = []; S.gy = []; S.ex = []; S.life = 20; S.pool = emptyPoolObj(); S.library = Array(20).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.life = 20; BOT.library = Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""})); TURN = {active:${act}, n:5, starter:me.id, phase:2}; botChanged(); pcStart(window.__d)`); };
  const card = (n, type, o = '', pw, tg, mc = '{0}', cmc = 0) => ev('newCard')({n, type, o, pw, tg, mc, cmc, img:null});
  const PX = "Prahv", WR = "Windriddle Palaces";
  w.__p = P[WR]; check(ev('planeAuto(window.__p)'), `${WR} gilt als automatisch`);
  start([P[WR], P[PX]]);
  // Dialog zeigt die obersten Karten offen
  ev('openPlaneDialog()'); await wait(50);
  const txt = d.querySelector('#modalBox').textContent;
  check(/Oberste Karten/.test(txt) && /Du: Swamp/.test(txt) && /KI: Island/.test(txt), 'Windriddle: Dialog zeigt die obersten Karten offen');
  ev('closeModal()');
  // Gratis-Spontanzauber oben in der Bibliothek der KI wirken: Wirkung für mich, danach in den Friedhof der KI
  w.__s = card('Gedankenblitz', 'Instant', 'Draw two cards.'); ev('BOT.library.unshift(window.__s); botChanged()');
  { const h0 = ev('S.hand.length'); const pr = ev('windriddlePlay("bot")'); await wait(300); await drain(); await pr; await wait(200);
    check(ev('S.hand.length') === h0 + 2, `Windriddle: Gedankenblitz der KI gewirkt, ich ziehe 2 (${ev('S.hand.length') - h0})`);
    check(ev('BOT.gy.some(x => x.n === "Gedankenblitz")') && !ev('S.gy.some(x => x.n === "Gedankenblitz")'), `Windriddle: Gedankenblitz liegt im Friedhof der KI (Besitzerin)`);
    check(ev('BOT.library[0].n') === 'Island', 'Windriddle: die Karte ist aus der Bibliothek der KI weg'); }
  // Land von oben der eigenen Bibliothek
  { const n0 = ev('S.bf.length'); const pr = ev('windriddlePlay(me.id)'); await wait(200); await drain(); await pr; await wait(100);
    check(ev('S.bf.length') === n0 + 1 && ev('S.bf.some(x => x.n === "Swamp")'), 'Windriddle: Sumpf von oben der eigenen Bibliothek gespielt'); }
  // Kreatur der KI von oben: kommt unter meine Kontrolle, stirbt sie, geht sie in den Friedhof der KI
  w.__k = card('Ornithopter', 'Artifact Creature — Thopter', 'Flying', 0, 2); ev('BOT.library.unshift(window.__k); botChanged()');
  { const pr = ev('windriddlePlay("bot")'); await wait(300); await drain(); await pr; await wait(200);
    const c = ev('S.bf.find(x => x.n === "Ornithopter")'); check(!!c && c.ow && c.ow.id === 'bot', 'Windriddle: Ornithopter der KI unter meiner Kontrolle, Besitzerin bleibt die KI');
    if(c){ w.__o = c; ev('moveCard(window.__o.u, "gy")'); await wait(100); check(ev('BOT.gy.some(x => x.n === "Ornithopter")'), 'Windriddle: stirbt er, liegt er im Friedhof der KI'); } }
  // Im Zug der KI darf ich nicht
  ev('TURN = {active:BOT_ID, n:6, starter:me.id, phase:2}'); { const l0 = ev('S.library.length'); await ev('windriddlePlay(me.id)'); check(ev('S.library.length') === l0, 'Windriddle: im Zug der KI nichts von oben'); }
  // Im Zug der KI: sie spielt ein Land von oben der eigenen Bibliothek
  start([P[WR], P[PX]], 'BOT_ID'); w.__l = card('Wald', 'Basic Land — Forest', ''); ev('BOT.library.unshift(window.__l); BOT.landPlayed = false; BOT.hand = []; botChanged()');
  ev('withBot("bot", () => botPlayLand())'); check(ev('BOT.bf.some(x => x.n === "Wald")') && ev('BOT.library[0].n') !== 'Wald', 'Windriddle KI: spielt den Wald von oben ihrer Bibliothek');
  start([P[PX], P[WR]], 'BOT_ID'); w.__l = card('Wald', 'Basic Land — Forest', ''); ev('BOT.library.unshift(window.__l); BOT.landPlayed = false; BOT.hand = []; botChanged()');
  ev('withBot("bot", () => botPlayLand())'); check(!ev('BOT.bf.some(x => x.n === "Wald")'), 'ohne Windriddle: kein Land von oben');
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
