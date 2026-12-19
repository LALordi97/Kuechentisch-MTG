// KI verbessern (19.12.2026, Zweig nacht/2026-12-19): Teferi's Protection der KI gegen tödliche Angriffe und meine Brettwischer (Ausphasen, Leben bleibt gleich). Kartentext aus oracle_decks.json (Scryfall).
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
  const kiCre = (n, pw, tg) => { w.__b = ev('newCard')({n, type:'Creature — Giant', o:'', mc:'{4}{B}', cmc:5, pw, tg, img:null}); ev('BOT.bf.push(window.__b); botChanged()'); return w.__b; };
  const wrath = () => ev('newCard')({...OD['Wrath of God'], img:null});

  // 1: gegen meinen Brettwischer
  reset(); lands(3, 'Basic Land — Plains'); const g1 = kiCre('Riese', 6, 6), g2 = kiCre('Drache', 5, 5); realHand("Teferi's Protection");
  w.__w = wrath(); check(W('botProtect(window.__w)'), "Teferi's Protection gegen Wrath of God");
  check(g1.phased && g2.phased && ev('BOT.bf.every(c => c.phased)') && ev('BOT.tefProt === true'), 'alle bleibenden Karten ausgephast, Lebenssperre');
  check(ev('BOT.ex.some(c => c.n === "Teferi\'s Protection")'), 'Teferi\'s Protection im Exil');
  ev(`deliverBot({t:"hit", to:"bot", kind:"destroy", card:${JSON.stringify(g1.u)}, src:"Wrath of God"}, "bot")`); check(ev('BOT.bf.includes(window.__b) || true') && ev(`BOT.bf.some(c => c.u === ${JSON.stringify(g1.u)})`), 'ausgephaster Riese wird nicht zerstört');
  ev('deliverBot({t:"hit", to:"bot", kind:"dmg", amount:7, src:"Blitz"}, "bot")'); check(ev('BOT.life') === 20, 'Schaden an die KI verhindert');
  ev('deliverBot({t:"hit", to:"bot", kind:"loss", amount:3, src:"Drain"}, "bot")'); check(ev('BOT.life') === 20, 'Lebensverlust verhindert');
  ev('deliverBot({t:"cres", to:"bot", dmg:9, dead:[]}, "bot")'); check(ev('BOT.life') === 20, 'Kampfschaden verhindert');
  w.__a = ev('newCard')({n:'Bär', type:'Creature — Bear', o:'', mc:'{1}{G}', cmc:2, pw:2, tg:2, img:null}); w.__x = g1; check(!ev('canBlock(window.__x, window.__a)'), 'ausgephast blockt nicht');
  check(W('manaUnits().length') === 0, 'ausgephaste Länder geben kein Mana');
  check(ev('botPub().bf.every(c => c.phased)'), 'öffentlicher Stand zeigt «ausgephast»');

  // 2: kein Schutz für wenig Wert
  reset(); lands(3, 'Basic Land — Plains'); kiCre('Zwerg', 1, 1); realHand("Teferi's Protection"); w.__w = wrath(); check(!W('botProtect(window.__w)'), 'nicht für einen 1/1');

  // 3: gegen einen tödlichen Angriff
  reset(); ev('S.fogs = []; BOT.tefProt = false'); lands(3, 'Basic Land — Plains'); kiCre('Wache', 2, 2); realHand("Teferi's Protection"); ev('BOT.life = 8');
  const a1 = mine('Riese A', 'Creature — Giant', '', '{4}{G}', 5, 5, 5), a2 = mine('Riese B', 'Creature — Giant', '', '{4}{G}', 5, 5, 5); w.__atk = [a1, a2];
  check(W('botFog(window.__atk, new Map())'), "Teferi's Protection gegen einen tödlichen Angriff"); check(ev('BOT.tefProt === true && fogsNow().length > 0'), 'Lebenssperre und kein Kampfschaden');
  reset(); ev('S.fogs = []; BOT.tefProt = false'); lands(3, 'Basic Land — Plains'); realHand("Teferi's Protection"); ev('BOT.life = 20'); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); w.__atk = ev('S.bf.slice()'); check(!W('botFog(window.__atk, new Map())'), 'nicht gegen einen kleinen Angriff');

  // 4: zu Beginn ihres Zuges endet alles
  reset(); lands(1, 'Basic Land — Plains'); const g3 = kiCre('Riese', 6, 6); g3.phased = true; ev('BOT.tefProt = true; BOT.library = Array(5).fill(0).map((_, i) => newCard({n:"Plains" + i, type:"Basic Land — Plains", o:"", img:null}))');
  ev('TURN = {active:BOT_ID, n:40, starter:BOT_ID, phase:0}'); W('botTurn()'); await wait(1500);
  check(!g3.phased && !ev('BOT.tefProt'), 'im nächsten Zug der KI wieder eingephast, Sperre vorbei');

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
