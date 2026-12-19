// KI verbessern (19.12.2026, Zweig nacht/2026-12-19): Zusatzzüge der KI (Temporal Mastery, Temporal Trespass, Emrakul). Kartentext aus oracle_decks.json (Scryfall).
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const OD = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_decks.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const reset = () => { ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.ex = []; BOT.life = 20; S.bf = []; S.hand = []; S.gy = []; S.ex = []; S.life = 20; BOT.turn = 5; BOT.later = []; TURN = {active:BOT_ID, n:30, starter:BOT_ID, phase:2}; botChanged(); commit()'); };
  const lands = (k, type = 'Basic Land — Island') => { for(let i = 0; i < k; i++){ w.__l = ev('newCard')({n:'Land' + i, type, o:'', img:null}); ev('BOT.bf.push(window.__l)'); } };
  const mine = (n, type, o, mc, cmc, pw, tg) => { w.__m = ev('newCard')({n, type, o, mc, cmc, pw, tg, img:null}); ev('S.bf.push(window.__m); commit()'); return w.__m; };
  const W = e => ev(`withBot("bot", () => ${e})`);
  const realHand = n => { w.__h = ev('newCard')({...OD[n], img:null}); ev('BOT.hand.push(window.__h); botChanged()'); return w.__h; };
  const castIt = c => { w.__c = c; const plan = W('castPlan(window.__c)'); w.__p = plan; if(!plan) return false; W('castFromHand(window.__c, window.__p)'); W('heurResolve(window.__c)'); return true; };
  const B = n => ev(`BOT.bf.find(c => c.n === ${JSON.stringify(n)})`);

  // 1: Mockingbird – Manawert bis zum bezahlten Mana, Bird und Fliegen
  check(W('extraTurnOf(newCard({...' + JSON.stringify(OD['Temporal Mastery']) + ', img:null}))'), 'Temporal Mastery ist ein Zusatzzug');
  check(W('extraTurnOf(newCard({...' + JSON.stringify(OD['Temporal Trespass']) + ', img:null}))'), 'Temporal Trespass ist ein Zusatzzug');
  check(!W('extraTurnOf(newCard({...' + JSON.stringify(OD['Final Fortune']) + ', img:null}))'), 'Final Fortune nicht (man verliert)');

  // 1: Temporal Mastery wirken
  reset(); ev('BOT.extraT = 0'); lands(7, 'Basic Land — Island'); realHand('Temporal Mastery'); check(W('botExtraTurn()'), 'KI wirkt Temporal Mastery');
  check(ev('BOT.extraT') === 1 && ev('BOT.ex.some(c => c.n === "Temporal Mastery")') && !ev('BOT.gy.some(c => c.n === "Temporal Mastery")'), 'ein Zusatzzug, Karte im Exil');

  // 2: Zugende → Zusatzzug, danach bin ich dran
  ev('BOT.library = Array(10).fill(0).map((_, i) => newCard({n:"Island" + i, type:"Basic Land — Island", o:"", img:null})); BOT.hand = []');
  ev('TURN = {active:BOT_ID, n:40, starter:BOT_ID, phase:2, ex:0}'); const t0 = ev('BOT.turn'); W('botTurn()'); await wait(1000);
  check(ev('TURN.active') === 'bot' && ev('TURN.ex') === 1 && ev('BOT.extraT') === 0, `nach dem Zug ein Zusatzzug der KI (${ev('TURN.active')} ex ${ev('TURN.ex')})`);
  await wait(2500); check(ev('TURN.active') === ev('me.id') && ev('BOT.turn') === t0 + 2, `danach bin ich am Zug (KI-Züge ${ev('BOT.turn') - t0})`);

  // 3: Emrakul, the Aeons Torn beim Wirken
  reset(); ev('BOT.extraT = 0'); w.__e = ev('newCard')({...OD['Emrakul, the Aeons Torn'], img:null, pw:15, tg:15}); W('botCastSelf(window.__e)'); check(ev('BOT.extraT') === 1, 'Emrakul: Zusatzzug beim Wirken');

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
