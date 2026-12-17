// KI verbessern (17.12.2026, Paket 3): Embleme, weitere Planeswalker, Verdoppler (Doubling Season, Hardened Scales, Roaming Throne), zusätzliche Länder, Karten von oben (Bolas's Citadel, Oracle of Mul Daya, Mystic Forge), Wild Growth & Co. Kartentext aus oracle_decks.json (Scryfall).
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


  const walker = (n, c) => { const x = kiBot(n, {loy:c}); x.c = c; x.cn = 'loyalty'; return x; }, pwGo = () => ev('withBot("bot", () => botPlaneswalkers())');
  const land = (n = 'Wald', type = 'Basic Land — Forest', o = '') => hand(n, type, '', 0, o);
  const turnReset = () => ev('BOT.emb = []; BOT._ldN = null; BOT.landPlayed = false');

  // 1: Embleme und Planeswalker
  reset(); turnReset(); await settle(); { walker('Teferi, Hero of Dominaria', 8); lib(9); mine('Riese', 'Creature — Giant', '', '{5}', 5, 6, 6); mine('Bär', 'Creature — Bear', '', '{1}', 1, 2, 2); pwGo(); check(num('BOT.emb.length') === 1 && onBf('Riese'), 'Teferi −8: Emblem'); ev('withBot("bot", () => botDraw(1))'); await act(); check(!onBf('Riese') && onBf('Bär'), 'Teferi-Emblem: jede gezogene Karte verbannt eine bleibende Karte'); }
  reset(); turnReset(); await settle(); { const n = kiCre('Ninja', 2, 2, {type:'Creature — Human Ninja'}); walker('Kaito, Bane of Nightmares', 4); pwGo(); check(P(n) === 3, `Kaito +1: Ninjas +1/+1 (${P(n)})`); ev('BOT.emb = []'); check(P(n) === 2, 'ohne Emblem wieder 2'); }
  // 2: Verdoppler
  reset(); turnReset(); await settle(); { kiBot('Doubling Season'); tokn('1/1 red Goblin', 2); const c = kiCre('Bär', 2, 2); check(toks('Goblin') === 4, `Doubling Season: 4 statt 2 Token (${toks('Goblin')})`); w.__q = c; ev('withBot("bot", () => botPlus(window.__q, 1))'); check(c.c === 2, `Doubling Season: 2 Marken (${c.c})`); kiBot('Hardened Scales'); c.c = 0; ev('withBot("bot", () => botPlus(window.__q, 1))'); check(c.c === 4, `mit Hardened Scales 4 (${c.c})`); }
  reset(); turnReset(); await settle(); { const t = kiBot('Roaming Throne', {pw:4, tg:4}); t.chosen = 'Elf'; lib(9); w.__e = kiCre('Elfe', 1, 1, {type:'Creature — Elf', o:'When this creature enters, draw a card.'}); ev('withBot("bot", () => botEtb(window.__e))'); check(num('BOT.hand.length') === 2, `Roaming Throne: Eintritts-Auslöser zweimal (${num('BOT.hand.length')})`); }
  reset(); turnReset(); await settle(); { kiBot('Drivnod, Carnage Dominus', {pw:8, tg:3}); kiBot('Marionette Apprentice', {pw:1, tg:2}); const o = kiCre('Opfer', 1, 1); await settle(); die(o); await act(); check(num('S.life') === 18, `Drivnod: Sterbe-Auslöser zweimal (${num('S.life')})`); }
  // 3: Länder
  reset(); turnReset(); await settle(); { kiBot('Azusa, Lost but Seeking', {pw:1, tg:2}); for(let i = 0; i < 5; i++) land(); ev('withBot("bot", () => botPlayLand())'); check(num('BOT.bf.filter(isLand).length') === 3, `Azusa: drei Länder (${num('BOT.bf.filter(isLand).length')})`); ev('withBot("bot", () => botMoreLand())'); check(num('BOT.bf.filter(isLand).length') === 3, 'und nicht mehr'); }
  reset(); turnReset(); await settle(); { land(); land(); ev('withBot("bot", () => botPlayLand())'); check(num('BOT.bf.filter(isLand).length') === 1, 'ohne Azusa ein Land'); kiBot('Exploration'); ev('withBot("bot", () => botMoreLand())'); check(num('BOT.bf.filter(isLand).length') === 2, 'Exploration nachträglich: ein zweites'); }
  reset(); turnReset(); await settle(); { lib(8); kiBot('Oracle of Mul Daya', {pw:2, tg:2}); ev('withBot("bot", () => botPlayLand())'); check(num('BOT.bf.filter(isLand).length') === 2 && num('BOT.library.length') === 6, 'Oracle of Mul Daya: zwei Länder von oben'); }
  // 4: von oben wirken
  reset(); turnReset(); await settle(); { lib(8); kiBot("Bolas's Citadel"); addLib('Drache', 'Creature — Dragon', '', {mc:'{5}{R}', cmc:6, pw:6, tg:6}); addLib('Bär', 'Creature — Bear', '', {mc:'{1}{G}', cmc:2, pw:2, tg:2}); await settle(); ev('withBot("bot", () => botTopCast(0))'); await act(); check(has('BOT.bf', 'Bär') && has('BOT.bf', 'Drache') && num('BOT.life') === 12 && num('BOT.bf.filter(isLand).length') === 1, `Bolas's Citadel: Bär und Drache für 8 Leben, dann ein Land (${num('BOT.life')})`); }
  reset(); turnReset(); await settle(); { ev('BOT.library = Array(8).fill(0).map(() => newCard({n:"Bär", type:"Creature — Bear", o:"", mc:"{G}", cmc:1, img:null}))'); lands(3, 'Basic Land — Island'); kiBot('Mystic Forge'); addLib('Stein', 'Artifact', '', {mc:'{2}', cmc:2}); await settle(); ev('withBot("bot", () => botTopCast(0))'); await act(); check(has('BOT.bf', 'Stein') && !has('BOT.bf', 'Bär') && num('BOT.bf.filter(c => c.tap).length') === 2, 'Mystic Forge: Artefakt von oben für 2 Mana, der Bär bleibt'); }
  // 5: Mana
  reset(); turnReset(); await settle(); { lands(1, 'Basic Land — Forest'); const g = hand('Wild Growth', 'Enchantment — Aura', '{G}', 1, OD['Wild Growth'].o); w.__g = g; ev('BOT.hand = []; BOT.bf.push(window.__g); withBot("bot", () => botAuraAttach(window.__g))'); check(num('withBot("bot", () => manaUnits().length)') === 2, 'Wild Growth: zwei Mana aus einem Wald'); }
  reset(); turnReset(); await settle(); { lands(2, 'Basic Land — Swamp'); kiBot('Crypt Ghast', {pw:2, tg:2}); check(num('withBot("bot", () => manaUnits().length)') === 4, 'Crypt Ghast: Sümpfe geben zwei'); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
