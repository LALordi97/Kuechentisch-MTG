// KI verbessern (16.12.2026, Paket 4): Chord of Calling, Nature's Rhythm, Beseech the Mirror, Electroduplicate, Molten Duplication, Exsanguinate, Ad Nauseam. Kartentext aus oracle_decks.json (Scryfall).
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
  const reset = () => { ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.life = 20; S.bf = []; S.hand = []; S.gy = []; S.life = 20; TURN = {active:BOT_ID, n:30, starter:BOT_ID, phase:2}; botChanged(); commit()'); };
  const lands = (k, type) => { for(let i = 0; i < k; i++){ w.__l = ev('newCard')({n:'Land' + i, type, o:'', img:null}); ev('BOT.bf.push(window.__l)'); } };
  const real = n => { w.__h = ev('newCard')({...OD[n], img:null}); ev('BOT.hand.push(window.__h); botChanged()'); return w.__h; };
  const mine = (n, type, o, mc, cmc, pw, tg) => { w.__m = ev('newCard')({n, type, o, mc, cmc, pw, tg, img:null}); ev('S.bf.push(window.__m); commit()'); return w.__m; };


  const kiCre = (n, pw, tg, extra = {}) => { w.__b = ev('newCard')({n, type:'Creature — Giant', o:'', mc:'{4}{B}', cmc:5, pw, tg, img:null, ...extra}); ev('BOT.bf.push(window.__b); botChanged()'); return w.__b; };
  const lib = k => ev(`BOT.library = Array(${k}).fill(0).map((_, i) => newCard({n:"Island" + i, type:"Basic Land — Island", o:"", img:null}))`);

  const pw = (n, loy) => { w.__pw = ev('newCard')({n, type:'Legendary Planeswalker — Test', o:'+1: Draw a card.', mc:'{2}{U}{U}', cmc:4, loy, img:null}); w.__pw.c = loy; w.__pw.cn = 'loyalty'; ev('S.bf.push(window.__pw); commit()'); return w.__pw; };
  const tok = (n, p, t) => { const x = mine(n, 'Token Creature — Soldier', '', '', 0, p, t); x.tok = true; return x; };
  const eot = async () => { ev('TURN = {active:me.id, n:30, starter:BOT_ID, phase:4}'); ev('withBot("bot", () => botEotPlays())'); await wait(50); };
  const onBf = n => ev(`S.bf.some(c => c.n === ${JSON.stringify(n)})`), inGy = n => ev(`S.gy.some(c => c.n === ${JSON.stringify(n)})`);


  const has = (z, n) => ev(`${z}.some(c => c.n === ${JSON.stringify(n)})`), num = e => ev(e), kiReal = (n, x = {}) => { w.__b = ev('newCard')({...OD[n], img:null, ...x}); ev('BOT.bf.push(window.__b); botScan()'); return w.__b; };
  const hand = (n, type, mc, cmc, o = '', x = {}) => { w.__h = ev('newCard')({n, type, o, mc, cmc, img:null, ...x}); ev('BOT.hand.push(window.__h)'); return w.__h; };
  const cast = c => { w.__c = c; const r = ev('withBot("bot", () => botCastHeur(window.__c))'); return r; };
  const toks = t => ev(`BOT.bf.filter(c => c.tok && new RegExp(${JSON.stringify(t)}).test(c.type + c.n)).length`);
  const die = c => { w.__d = c; ev('botToZone(window.__d, "gy")'); };
  const spell = () => hand('Testzauber', 'Sorcery', '{U}', 1, 'Scry 1.');
  const trig = (k, e = '{}') => ev(`withBot("bot", () => botTrig(${JSON.stringify(k)}, ${e}))`);


  const main2 = async () => { ev('withBot("bot", () => heurMain2())'); await wait(30); };
  const libCard = (n, type, mc, cmc, p, t) => { w.__x = ev('newCard')({n, type, o:'', mc, cmc, pw:p, tg:t, img:null}); ev('BOT.library.push(window.__x)'); };

  for(const [n, k] of [['Chord of Calling', 8], ["Nature's Rhythm", 7]]){ reset(); lib(5); libCard('Grosser', 'Creature — Beast', '{4}{G}', 5, 6, 6); lands(k, 'Basic Land — Forest'); real(n); await main2(); check(has('BOT.bf', 'Grosser') && has('BOT.gy', n), `${n}: Kreatur mit Manawert 5 ins Spiel`); }
  reset(); { lib(5); libCard('Grosser', 'Creature — Beast', '{4}{G}', 5, 6, 6); lands(4, 'Basic Land — Swamp'); real('Beseech the Mirror'); await main2(); check(has('BOT.hand', 'Grosser') && has('BOT.gy', 'Beseech the Mirror'), 'Beseech the Mirror: Karte auf die Hand'); }
  for(const [n, k] of [['Electroduplicate', 3], ['Molten Duplication', 2]]){ reset(); lib(5); lands(k, 'Basic Land — Mountain'); kiCre('Riese', 6, 6); real(n); ev('withBot("bot", () => botCopySpell(0, true))'); await wait(20); const x = ev('BOT.bf.find(c => c.tok && c.n === "Riese")'); check(!!x && !x.sick && ev('botHaste')(x), `${n}: Kopie mit Eile vor dem Kampf`); ev('withBot("bot", () => botDashEnd())'); check(!ev('BOT.bf.some(c => c.tok && c.n === "Riese")'), `${n}: Kopie am Zugende geopfert`); }
  reset(); { lands(7, 'Basic Land — Swamp'); real('Exsanguinate'); ev('S.life = 5'); await main2(); check(num('S.life') === 0 && num('BOT.life') === 25, `Exsanguinate: X = 5 tödlich (${num('S.life')}/${num('BOT.life')})`); }
  reset(); { lands(4, 'Basic Land — Swamp'); real('Exsanguinate'); await main2(); check(has('BOT.hand', 'Exsanguinate'), 'Exsanguinate: mit X = 2 noch nicht'); }
  reset(); { ev(`BOT.library = Array(40).fill(0).map((_, i) => newCard({n:"Zauber" + i, type:"Sorcery", o:"", mc:"{1}{B}", cmc:2, img:null}))`); lands(5, 'Basic Land — Swamp'); real('Ad Nauseam'); await main2(); check(num('BOT.life') === 10 && num('BOT.hand.length') === 5, `Ad Nauseam: fünf Karten, 10 Leben (${num('BOT.hand.length')}/${num('BOT.life')})`); }
  reset(); { lib(40); lands(5, 'Basic Land — Swamp'); real('Ad Nauseam'); ev('BOT.life = 9'); await main2(); check(has('BOT.hand', 'Ad Nauseam'), 'Ad Nauseam: bei 9 Leben nicht'); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
