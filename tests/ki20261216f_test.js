// KI verbessern (16.12.2026, Paket 6): die KI hält sich an die Regeln ihrer Manaquellen (Zweifarbenländer geben 1 Mana, Mana Vault, Grim Monolith, Mox Diamond/Opal/Amber, Chrome Mox, Springleaf Drum, Ancient Tomb …), Mystic Remora, Necropotence, Chalice of the Void. Kartentext aus oracle_decks.json (Scryfall).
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


  const units = () => ev('withBot("bot", () => manaUnits().length)'), turn = async () => { ev('BOT.active = true; BOT.turn = 5; TURN = {active:BOT_ID, n:TURN.n + 1, starter:BOT_ID, phase:2}'); const p = ev('botTurn()'); for(let i = 0; i < 30; i++) await wait(10); await p; };
  const mo = n => ev('manaOf')({...OD[n]});

  reset(); { kiReal('Authority of the Consuls'); w.__h = ev('newCard')({n:'Elf', type:'Creature — Elf', o:'', mc:'{G}', cmc:1, pw:1, tg:1, img:null}); ev('S.hand.push(window.__h); moveCard(window.__h.u, "bf")'); await wait(30); check(w.__h.tap === true, 'Authority of the Consuls: meine Kreatur kommt getappt'); }
  // 1: manaOf
  for(const [n, k] of [['Steam Vents', 1], ['Raffine\'s Tower', 1], ['Spirebluff Canal', 1], ['Dimir Signet', 1], ['Sol Ring', 2], ['Ancient Tomb', 2], ['Mana Vault', 3], ['Noble Hierarch', 1], ['Smothering Tithe', 0], ['Cryptolith Rite', 0], ['Lotus Petal', 1], ['Dryad Arbor', 1]]) if(OD[n]) check(mo(n) === k, `manaOf ${n}: ${k} (${mo(n)})`);
  reset(); { kiReal('Smothering Tithe'); lands(3, 'Basic Land — Plains'); check(units() === 3, 'Smothering Tithe ist keine Manaquelle'); }
  // 2: Bedingungen
  reset(); { kiReal('Mox Opal'); check(units() === 0, 'Mox Opal allein: kein Mana'); ev('botTokens("Food", 2)'); check(units() === 1, 'Mox Opal mit drei Artefakten: 1 Mana'); }
  reset(); { kiReal('Mox Amber'); check(units() === 0, 'Mox Amber ohne legendäre Kreatur: kein Mana'); kiCre('Legende', 2, 2, {type:'Legendary Creature — Elf'}); check(units() === 1, 'Mox Amber mit legendärer Kreatur'); }
  reset(); { kiReal('Springleaf Drum'); check(units() === 0, 'Springleaf Drum ohne Kreatur: kein Mana'); const e = kiCre('Elf', 1, 1); e.sick = true; check(units() === 1, 'Springleaf Drum mit Kreatur: 1 Mana'); ev('withBot("bot", () => payPlan(planPayment("{G}")))'); check(e.tap && ev('BOT.bf[0].tap'), 'Springleaf Drum tappt die Kreatur mit'); }
  reset(); { lib(5); real('Mox Diamond'); check(!ev('withBot("bot", () => castPlan(BOT.hand[0]))'), 'Mox Diamond ohne Land auf der Hand: nicht wirken'); w.__l = ev('newCard')({n:'Sumpf', type:'Basic Land — Swamp', o:'', img:null}); ev('BOT.hand.push(window.__l)'); cast(ev('BOT.hand[0]')); check(has('BOT.bf', 'Mox Diamond') && has('BOT.gy', 'Sumpf') && units() === 1, 'Mox Diamond: wirft ein Land ab'); }
  reset(); { real('Chrome Mox'); hand('Blitz', 'Instant', '{R}', 1); hand('Wurm', 'Creature — Wurm', '{4}{G}{G}', 6, '', {pw:6, tg:6}); cast(ev('BOT.hand[0]')); const m = ev('BOT.bf.find(c => c.n === "Chrome Mox")'); check(!!m && num('BOT.hand.length') === 1 && num('BOT.ex.length') >= 1 && m.impC.length === 1 && units() === 1, `Chrome Mox: prägt eine farbige Karte (${m && m.impC})`); ev('BOT.ex = []'); }
  reset(); { kiReal("Gaea's Cradle"); check(units() === 0, "Gaea's Cradle ohne Kreatur: kein Mana"); kiCre('Elf', 1, 1, {type:'Creature — Elf'}); kiCre('Elf', 1, 1, {type:'Creature — Elf'}); check(units() === 2, "Gaea's Cradle mit zwei Kreaturen: 2 Mana"); const a = kiReal('Elvish Archdruid', {pw:2, tg:2}); a.sick = false; check(units() === 6, `Elvish Archdruid: drei Elfen, dazu Cradle 3 (${units()})`); }
  // 3: Leben
  reset(); { kiReal('Ancient Tomb'); ev('withBot("bot", () => payPlan(planPayment("{2}")))'); check(num('BOT.life') === 18, 'Ancient Tomb: 2 Schaden'); ev('BOT.bf[0].tap = false; BOT.life = 3'); check(units() === 0, 'Ancient Tomb: bei 3 Leben nicht mehr'); }
  reset(); { ev('botTokens("Treasure", 1)'); lands(1, 'Basic Land — Forest'); ev('withBot("bot", () => payPlan(planPayment("{G}")))'); check(toks('Treasure') === 1 && ev('BOT.bf.find(isLand).tap'), 'Land zuerst, Treasure bleibt'); }
  // 4: Enttappen
  reset(); { lib(20); const v = kiReal('Mana Vault'), g = kiReal('Grim Monolith'); v.tap = true; g.tap = true; lands(2, 'Basic Land — Island'); ev('BOT.bf.forEach(c => { c.tap = true; }); BOT.hand = []'); await turn(); check(v.tap && g.tap && ev('BOT.bf.filter(isLand).every(l => !l.tap)') && num('BOT.life') === 19, `Mana Vault und Grim Monolith bleiben getappt, Vault 1 Schaden (Leben ${num('BOT.life')})`); }
  reset(); { lib(20); const g = kiReal('Grim Monolith'); g.tap = true; lands(5, 'Basic Land — Island'); ev('BOT.hand = []'); await turn(); check(!g.tap, 'Grim Monolith: mit Restmana {4} enttappt'); }
  // 5: Mystic Remora, Necropotence
  reset(); { lib(20); kiReal('Mystic Remora'); lands(3, 'Basic Land — Island'); await turn(); check(has('BOT.bf', 'Mystic Remora') && ev('BOT.bf.find(c => c.n === "Mystic Remora").c') === 1, 'Mystic Remora: {1} bezahlt'); await turn(); check(has('BOT.bf', 'Mystic Remora'), 'Mystic Remora: {2} bezahlt'); await turn(); check(has('BOT.gy', 'Mystic Remora'), 'Mystic Remora: beim dritten Mal geopfert'); }
  reset(); { lib(30); kiReal('Necropotence'); ev('BOT.hand = []'); await turn(); check(num('BOT.hand.length') === 7 && num('BOT.life') === 13, `Necropotence: kein Ziehschritt, 7 Karten für 7 Leben (${num('BOT.hand.length')}/${num('BOT.life')})`); }
  // 6: Chalice of the Void
  reset(); { lands(2, 'Basic Land — Island'); cast(real('Chalice of the Void')); const ch = ev('BOT.bf.find(c => c.n === "Chalice of the Void")'); check(!!ch && ch.c === 1, 'Chalice of the Void mit X = 1'); check(!ev('withBot("bot", () => castPlan(newCard({n:"Blitz", type:"Instant", o:"", mc:"{U}", cmc:1, img:null})))'), 'KI wirkt selbst keine Zauber mit Manawert 1');
    check(await ev('botsRespond({n:"Elf", type:"Creature — Elf", o:"", mc:"{G}", cmc:1})') === true && await ev('botsRespond({n:"Bär", type:"Creature — Bear", o:"", mc:"{1}{G}", cmc:2})') === false, 'mein Zauber mit Manawert 1 wird neutralisiert, mit 2 nicht'); check(await ev('botsRespond({n:"Fest", type:"Creature", o:"This spell can\'t be countered.", mc:"{G}", cmc:1})') === false, '«can\'t be countered» kommt durch'); }
  // 7: Moonshadow
  if(OD['Moonshadow']){ reset(); lands(1, 'Basic Land — Swamp'); const m = real('Moonshadow'); m.pw = 7; m.tg = 7; cast(m); check(m.c === -6, `Moonshadow: sechs -1/-1-Marken (${m.c})`); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
