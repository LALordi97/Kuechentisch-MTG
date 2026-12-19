// KI verbessern (19.12.2026, Paket 2): Mana aus Auslösern der KI (Birgi, Electro, Burning-Tree Emissary, Crumbling Vestige, Hulking Raptor, Savage Ventmaw, Klauth, Carpet of Flowers, Kinnan). Kartentext aus oracle_decks.json (Scryfall).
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
  const kiReal = (n, x = {}) => { w.__b = ev('newCard')({...OD[n], img:null, ...x}); ev('BOT.bf.push(window.__b)'); return w.__b; };
  const trig = (k, e = '{}') => W(`botTrig(${JSON.stringify(k)}, ${e})`);
  const units = () => W('manaUnits().length'), fl = () => ev('(BOT.float || []).filter(f => !f.tap).length');
  const hand = (n, type, mc, cmc, o = '', x = {}) => { w.__h = ev('newCard')({n, type, o, mc, cmc, img:null, ...x}); ev('BOT.hand.push(window.__h)'); return w.__h; };

  // 1: Birgi – jeder Zauber gibt {R}, das bis Zugende bleibt und den nächsten Zauber bezahlt
  reset(); ev('BOT.float = []'); kiReal('Birgi, God of Storytelling // Harnfel, Horn of Bounty'); lands(1, 'Basic Land — Mountain');
  const s1 = hand('Schock', 'Instant', '{R}', 1, 'Scry 1.'), s2 = hand('Schock2', 'Instant', '{R}', 1, 'Scry 1.');
  check(castIt(s1), 'erster Zauber mit dem Berg'); await wait(30); check(fl() === 1, `Birgi: ein {R} schwebt (${fl()})`);
  check(castIt(s2), 'zweiter Zauber mit dem Mana von Birgi'); check(fl() === 1, 'zweiter Zauber gibt wieder {R}');
  ev('TURN = {active:me.id, n:31, starter:BOT_ID, phase:2}'); check(W('botFloatUnits().length') === 0, 'am Zugende weg');

  // 2: Burning-Tree Emissary: {R}{G} beim Eintreten
  reset(); ev('BOT.float = []'); lands(2, 'Basic Land — Forest'); const bte = realHand('Burning-Tree Emissary'); check(castIt(bte), 'Burning-Tree Emissary gewirkt');
  check(fl() === 2 && String(ev('BOT.float.map(f => f.cols[0]).sort().join("")')) === 'GR', 'Burning-Tree Emissary: {R}{G} schweben');
  const bear = hand('Bär', 'Creature — Bear', '{1}{G}', 2, '', {pw:2, tg:2}); check(castIt(bear), 'damit eine 2-Mana-Kreatur bezahlt'); check(fl() === 0, 'Mana verbraucht');

  // 3: Crumbling Vestige – ein Mana beliebiger Farbe
  reset(); ev('BOT.float = []'); const cv = kiReal('Crumbling Vestige'); w.__c = cv; W('botEtb(window.__c)'); check(fl() === 1 && ev('BOT.float[0].cols.length') === 5, 'Crumbling Vestige: ein Mana beliebiger Farbe');

  // 4: Hulking Raptor zu Beginn des ersten Hauptsegments
  reset(); ev('BOT.float = []'); kiReal('Hulking Raptor'); trig('main1'); check(fl() === 2, `Hulking Raptor: {G}{G} (${fl()})`);

  // 5: Savage Ventmaw und Klauth beim Angriff
  reset(); ev('BOT.float = []'); const sv = kiReal('Savage Ventmaw'); sv.sick = false; w.__a = [sv]; W('botAtkTriggers(window.__a)'); check(fl() === 6, `Savage Ventmaw: sechs Mana (${fl()})`);
  reset(); ev('BOT.float = []'); const kl = kiReal('Klauth, Unrivaled Ancient', {pw:7, tg:5}); kl.sick = false; const ot = kiReal('Hulking Raptor', {pw:5, tg:3}); ot.sick = false; w.__a = [kl, ot]; W('botAtkTriggers(window.__a)'); check(fl() === 12, `Klauth: Stärke 7 + 5 = 12 Mana (${fl()})`);

  // 6: Carpet of Flowers zählt meine Inseln
  reset(); ev('BOT.float = []'); kiReal('Carpet of Flowers'); for(let i = 0; i < 3; i++) mine('Insel' + i, 'Basic Land — Island', '', '', 0); hand('Blau', 'Sorcery', '{U}{U}', 2); trig('main1'); check(fl() === 3 && ev('BOT.float[0].cols[0]') === 'U', `Carpet of Flowers: drei {U} (${fl()})`);

  // 7: Kinnan – Nichtland-Manaquellen geben ein Mana mehr
  reset(); ev('BOT.float = []'); lands(1, 'Basic Land — Forest'); const before = units(); w.__r = ev('newCard')({n:'Sol Ring', type:'Artifact', o:'{T}: Add {C}{C}.', mc:'{1}', cmc:1, img:null}); ev('BOT.bf.push(window.__r)'); const mid = units(); kiReal('Kinnan, Bonder Prodigy'); check(units() === mid + 1 && mid === before + 2, `Kinnan: Sol Ring gibt drei (${before}/${mid}/${units()})`);

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
