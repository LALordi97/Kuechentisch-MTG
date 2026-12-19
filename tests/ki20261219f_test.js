// KI verbessern (19.12.2026, Paket 6): Underworld Breach der KI (Escape aus dem Friedhof); Commandeer. Kartentext aus oracle_decks.json (Scryfall).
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
  const gyAdd = (n, type, mc = '', o = '') => { w.__g = ev('newCard')({n, type, o, mc, cmc:mc ? 2 : 0, img:null}); ev('BOT.gy.push(window.__g)'); return w.__g; };
  const libFill = () => ev('BOT.library = Array(20).fill(0).map((_, i) => newCard({n:"Island" + i, type:"Basic Land — Island", o:"", img:null}))');

  reset(); libFill(); lands(2, 'Basic Land — Mountain'); lands(2, 'Basic Land — Island'); const br = gyAdd('Grübeln', 'Sorcery', '{1}{U}', 'Draw two cards.'); ['Wald', 'Insel', 'Berg'].forEach(n => gyAdd(n, 'Basic Land — Forest'));
  const bc = realHand('Underworld Breach'); w.__b = bc; check(!W('botNoCast(window.__b)'), 'Breach lohnt sich (Grübeln im Friedhof)');
  check(W('botCastHeur(window.__b)'), 'KI spielt Underworld Breach'); const h0 = ev('BOT.hand.length');
  check(W('botFlashback(0)'), 'KI wirkt Grübeln mit Escape'); check(ev('BOT.hand.length') === h0 + 2, 'zieht zwei');
  check(ev('BOT.gy.includes(window.__g) || BOT.gy.some(c => c.n === "Grübeln")') && ev('BOT.ex.filter(c => /Wald|Insel|Berg/.test(c.n)).length') === 3, 'Grübeln bleibt im Friedhof, drei Länder verbannt');
  reset(); lands(4, 'Basic Land — Mountain'); ['Wald', 'Insel', 'Berg', 'Sumpf'].forEach(n => gyAdd(n, 'Basic Land — Forest')); const b2 = realHand('Underworld Breach'); w.__b = b2; check(!!W('botNoCast(window.__b)'), 'ohne nützlichen Zauber im Friedhof kein Breach');

  // Commandeer: mein Zauber wirkt für die KI
  const blue = k => { for(let i = 0; i < k; i++){ w.__u = ev('newCard')({n:'Blau' + i, type:'Instant', o:'Scry 1.', mc:'{U}', cmc:1, img:null}); ev('BOT.hand.push(window.__u)'); } };
  reset(); libFill(); realHand('Commandeer'); blue(2); w.__s = ev('newCard')({n:'Weisheit', type:'Sorcery', o:'Draw two cards.', mc:'{2}{U}', cmc:3, img:null});
  ev('window.__s.o = "Draw three cards."; window.__s.mc = "{3}{U}{U}"; window.__s.cmc = 5');
  check(await ev('withBot("bot", () => botRespond(window.__s))'), 'KI übernimmt meinen grossen Zauber mit Commandeer (zwei blaue Karten verbannt)');
  check(ev('BOT.hand.length') === 3 && ev('BOT.ex.filter(c => /^Blau/.test(c.n)).length') === 2, `KI zieht die drei Karten (Hand ${ev('BOT.hand.length')})`);
  reset(); libFill(); lands(7, 'Basic Land — Island'); realHand('Commandeer'); blue(2); const bear = mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 4, 4); w.__s = ev('newCard')({n:'Mord', type:'Instant', o:'Destroy target creature.', mc:'{1}{B}{B}', cmc:3, img:null});
  check(await ev('withBot("bot", () => botRespond(window.__s))'), 'KI übernimmt meinen Mord');
  check(ev('S.gy.some(c => c.n === "Bär")'), 'mein Bär wird zerstört');
  reset(); libFill(); realHand('Commandeer'); blue(2); w.__s = ev('newCard')({n:'Bär', type:'Creature — Bear', o:'', mc:'{1}{G}', cmc:2, pw:2, tg:2, img:null}); check(!(await ev('withBot("bot", () => botRespond(window.__s))')), 'Kreaturen nicht');

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
