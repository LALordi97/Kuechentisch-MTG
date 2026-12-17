// KI verbessern (17.12.2026, Paket 2): aktivierte Fähigkeiten mit Opfer-, Lebens- und Abwurfkosten, unblockbar machen, Man-Lands, Ring, Urza's Saga, eigene Boni «für jede …» der KI-Kreaturen. Kartentext aus oracle_decks.json (Scryfall).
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
  const reset = () => { ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.life = 20; S.bf = []; S.hand = []; S.gy = []; S.life = 20; BOT.turn = 5; BOT.later = []; TURN = {active:BOT_ID, n:30, starter:BOT_ID, phase:2}; botChanged(); commit()'); };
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


  const sac = () => ev('withBot("bot", () => botSacAbils(0))');
  const playLand = n => { w.__l = ev('newCard')({...OD[n], img:null}); ev('BOT.hand = [window.__l]; BOT.landPlayed = false; withBot("bot", () => botPlayLand())'); };
  const libLand = (n, type, o = '') => { w.__x = ev('newCard')({n, type, o, img:null}); ev('BOT.library.push(window.__x)'); };


  const flush = () => wait(40), act = async () => { ev('commit()'); await flush(); await flush(); };
  const kiBot = (n, x = {}) => kiReal(n, x);
  const addLib = (n, type, o = '', x = {}) => { w.__x = ev('newCard')({n, type, o, img:null, ...x}); ev('BOT.library.unshift(window.__x)'); return w.__x; };
  const settle = async () => { ev('withBot("bot", () => botScan())'); await act(); };


  const more = () => ev('withBot("bot", () => botActMore(0))'), pre = () => ev('withBot("bot", () => botPreAttack())'), tokn = (n, k = 1) => ev(`withBot("bot", () => botTokens(${JSON.stringify(n)}, ${k}))`);
  const P = c => ev('power')(c);

  // 1: Kosten
  reset(); await settle(); { kiBot('Goblin Bombardment'); tokn('1/1 red Goblin', 3); more(); check(num('S.life') === 20 && toks('Goblin') === 3, 'Goblin Bombardment: 3 Goblins bei 20 Leben aufgespart'); ev('S.life = 3'); more(); await act(); check(num('S.life') <= 0 && toks('Goblin') === 0, `Goblin Bombardment: drei Schaden tödlich (${num('S.life')})`); }
  reset(); await settle(); { kiBot('Yawgmoth, Thran Physician', {pw:2, tg:4}); lib(30); tokn('1/1 white Soldier', 2); mine('Elf', 'Creature — Elf', '', '{G}', 1, 1, 1); more(); await act(); check(num('BOT.hand.length') === 2 && num('BOT.life') === 18 && !onBf('Elf'), `Yawgmoth: zwei Token, zwei Karten, Elf stirbt (${num('BOT.hand.length')}, ${num('BOT.life')})`); }
  reset(); await settle(); { kiBot('Griselbrand', {pw:7, tg:7}); lib(40); more(); await act(); check(num('BOT.hand.length') === 7 && num('BOT.life') === 13, `Griselbrand: 7 Leben, 7 Karten (${num('BOT.hand.length')}, ${num('BOT.life')})`); more(); check(num('BOT.life') === 13, 'Griselbrand: bei 13 Leben nicht nochmals'); }
  reset(); await settle(); { kiBot('Haywire Mite', {pw:1, tg:1}); lands(1, 'Basic Land — Forest'); more(); check(has('BOT.bf', 'Haywire Mite'), 'Haywire Mite: ohne Ziel behalten'); mine('Grosses Artefakt', 'Artifact', 'Whenever you draw a card, you gain 1 life.', '{5}', 5); more(); await act(); check(!onBf('Grosses Artefakt') && has('BOT.gy', 'Haywire Mite'), 'Haywire Mite: verbannt das Artefakt'); }
  reset(); await settle(); { kiBot('Sakura-Tribe Elder', {pw:1, tg:1}); ev('BOT.library = []'); libLand('Wald', 'Basic Land — Forest'); more(); await act(); check(has('BOT.bf', 'Wald') && has('BOT.gy', 'Sakura-Tribe Elder'), 'Sakura-Tribe Elder: Land getappt ins Spiel'); }
  reset(); await settle(); { const h = kiBot("Dragon's Hoard"); h.c = 1; h.cn = 'gold'; lib(20); more(); await act(); check(h.c === 0 && h.tap && num('BOT.hand.length') === 1, "Dragon's Hoard: Goldmarke für eine Karte"); }
  // 2: vor dem Angriff
  reset(); await settle(); { lands(4, 'Basic Land — Island'); const r = kiBot("Rogue's Passage"), a = kiCre('Riese', 5, 5); mine('Mauer', 'Creature — Wall', '', '{1}', 1, 0, 9); check(ev('canBlock')(w.__m, a), 'vorher blockbar'); pre(); check(!ev('canBlock')(w.__m, a) && r.tap, "Rogue's Passage: Riese unblockbar"); const at = ev('withBot("bot", () => botChooseAttackers())'); check(at.includes(a), 'und er greift an'); }
  reset(); await settle(); { lands(4, 'Land'); ev('BOT.bf.forEach(c => { c.o = "{T}: Add {W} or {U}."; })'); const r = kiBot('Restless Anchorage', {}); r.sick = false; pre(); check(ev('isCreature')(r) && P(r) === 2, `Restless Anchorage: greift ohne Flieger-Blocker an (${P(r)})`); ev('withBot("bot", () => botClearEot())'); check(!ev('isCreature')(r) && ev('isLand')(r), 'und ist danach wieder nur ein Land'); }
  // 3: Ring
  reset(); await settle(); { ev('BOT.ringN = 0'); const n = kiBot('Nazgûl', {pw:1, tg:2}); ev('withBot("bot", () => botEtb(window.__b))'); await act(); check(n.ringB && n.c === 1, `Nazgûl: Ring-Träger mit Marke (${n.c})`); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 9, 9); check(!ev('canBlock')(w.__m, n), 'Ring-Träger: stärkere Kreatur kann nicht blocken'); }
  // 4: Urza's Saga
  reset(); await settle(); { lands(3, 'Basic Land — Island'); const s = kiBot("Urza's Saga"); ev('withBot("bot", () => botSagaChapter(window.__b, 2))'); check(s.construct === true, "Urza's Saga II: Construct-Fähigkeit"); ev('withBot("bot", () => heurMain2())'); await act(); const z = ev('BOT.bf.find(c => c.n === "Construct")'); check(!!z && P(z) === 1, `Construct zählt die Artefakte der KI (${z && P(z)})`); ev('BOT.library = [newCard({n:"Amulett", type:"Artifact", o:"", mc:"{1}", cmc:1, img:null}), newCard({n:"Teuer", type:"Artifact", o:"", mc:"{3}", cmc:3, img:null})]'); ev('withBot("bot", () => botSagaChapter(window.__b, 3))'); check(has('BOT.bf', 'Amulett') && P(z) === 2, `Urza's Saga III: Artefakt ins Spiel (${P(z)})`); }
  // 5: Boni
  reset(); await settle(); { const k = kiBot('Knight of the Reliquary', {pw:2, tg:2}); ev('BOT.gy.push(newCard({n:"L1", type:"Land", o:"", img:null}), newCard({n:"L2", type:"Land", o:"", img:null}))'); check(P(k) === 4, `Knight of the Reliquary der KI: 2 Länder im Friedhof (${P(k)})`); const s = kiBot('Storm-Kiln Artist', {pw:2, tg:2}); tokn('Treasure', 2); check(P(s) === 4, `Storm-Kiln Artist: 2 Artefakte (${P(s)})`); const c = kiBot('Cultivator Colossus', {}); lands(3, 'Basic Land — Forest'); mine('Wald', 'Basic Land — Forest', ''); check(P(c) === 3, `Cultivator Colossus zählt die Länder der KI, nicht meine (${P(c)})`); const e = kiBot('Blackblade Reforged'); e.eq = k.u; check(P(k) === 7, `Blackblade Reforged: +1/+1 pro Land (${P(k)})`); }
  // 6: Planeswalker, Vial, Stoneforge
  reset(); await settle(); { ev('BOT.library = [newCard({n:"Bär", type:"Creature — Bear", o:"", img:null}), newCard({n:"Ponder", type:"Sorcery", o:"", cmc:1, img:null}), newCard({n:"L", type:"Land", o:"", img:null}), newCard({n:"L", type:"Land", o:"", img:null})]'); const nar = kiBot('Narset, Parter of Veils', {loy:5}); nar.c = 5; nar.cn = 'loyalty'; ev('withBot("bot", () => botPlaneswalkers())'); check(has('BOT.hand', 'Ponder') && nar.c === 3, `Narset −2: Nichtkreatur auf die Hand (${nar.c})`); }
  reset(); await settle(); { const v = kiBot('Aether Vial'); v.c = 2; hand('Bär', 'Creature — Bear', '{1}{G}', 2, '', {pw:2, tg:2}); trig('upkeep'); check(v.c === 2, 'Aether Vial: bleibt auf 2, wenn eine passende Kreatur da ist'); ev('withBot("bot", () => botActivate(0))'); check(has('BOT.bf', 'Bär') && v.tap, 'Aether Vial: legt den Bären'); }
  reset(); await settle(); { lands(2, 'Basic Land — Plains'); const s = kiBot('Stoneforge Mystic', {pw:1, tg:2}); s.sick = false; hand('Batterskull', 'Artifact — Equipment', '{5}', 5); ev('withBot("bot", () => botActivate(0))'); check(has('BOT.bf', 'Batterskull'), 'Stoneforge Mystic: Ausrüstung aus der Hand'); }
  // 7: Kontrollwechsel
  reset(); await settle(); { mine('Riese', 'Creature — Giant', 'Trample', '{6}', 6, 7, 7); kiBot('Gilded Drake', {pw:3, tg:3}); ev('withBot("bot", () => botEtb(window.__b))'); await act(); check(has('BOT.bf', 'Riese') && !onBf('Riese') && onBf('Gilded Drake') && !has('BOT.bf', 'Gilded Drake'), 'Gilded Drake: Tausch mit meiner besten Kreatur'); die(ev('BOT.bf.find(c => c.n === "Riese")')); await act(); check(has('S.gy', 'Riese') && !has('BOT.gy', 'Riese'), 'gestohlene Kreatur stirbt in meinen Friedhof'); ev('moveCard(S.bf.find(c => c.n === "Gilded Drake").u, "gy"); commit()'); await act(); check(has('BOT.gy', 'Gilded Drake'), 'Gilded Drake stirbt in den Friedhof der KI'); }
  reset(); await settle(); { const t = kiBot('Hellkite Tyrant', {pw:6, tg:5}); mine('Sol Ring', 'Artifact', '{T}: Add {C}{C}.', '{1}', 1); mine('Wald', 'Basic Land — Forest', ''); w.__t = t; ev('withBot("bot", () => botHits([{a:window.__t, amount:6}], me.id))'); await act(); check(has('BOT.bf', 'Sol Ring') && !onBf('Sol Ring') && onBf('Wald'), 'Hellkite Tyrant: nimmt meine Artefakte'); }
  reset(); ev('S.ex = []'); await settle(); { const t = kiBot('Lord of the Void', {pw:7, tg:7}); ev('S.library = Array(9).fill(0).map((_, i) => newCard({n:i === 3 ? "Drache" : "L" + i, type:i === 3 ? "Creature — Dragon" : "Land", o:"", pw:5, tg:5, img:null}))'); w.__t = t; ev('withBot("bot", () => botHits([{a:window.__t, amount:7}], me.id))'); await act(); check(has('BOT.bf', 'Drache') && num('S.ex.length') === 6 && num('S.library.length') === 2, `Lord of the Void: sieben verbannt, Drache zur KI (${num('S.ex.length')}, ${num('S.library.length')})`); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
