// KI verbessern (17.12.2026, Paket 4): Zauber, die bisher keine KI-Funktion kannte (botGenSpells): Submerge, Echoing Truth, New Blood, Merchant Scroll, Rishkar's Expertise, Planar Engineering … und Kopien mit Eile (Heat Shimmer, Twinflame). Kartentext aus oracle_decks.json (Scryfall).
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


  const gen = (n, l = 8, type = 'Basic Land — Forest Island Swamp Mountain Plains') => { if(l) lands(l, type); real(n); ev('withBot("bot", () => botGenSpells(0))'); return act(); };
  const names = Object.keys(OD).filter(n => { w.__s = ev('newCard')({...OD[n], img:null}); return !!ev('withBot("bot", () => genSpellOf(window.__s))'); });
  console.log('       verstanden:', names.join(', ')); check(names.length >= 18, `allgemeine Zauber: ${names.length} Karten`);

  reset(); await settle(); await gen('Submerge'); check(has('BOT.hand', 'Submerge'), 'Submerge: ohne Ziel behalten'); mine('Riese', 'Creature — Giant', '', '{5}', 5, 6, 6); ev('withBot("bot", () => botGenSpells(0))'); await act(); check(ev('S.library[0].n') === 'Riese' && has('BOT.gy', 'Submerge'), 'Submerge: mein Riese oben auf meine Bibliothek');
  reset(); await settle(); ['A', 'A', 'B'].forEach(n => mine(n, 'Creature — Giant', '', '{4}', 4, 4, 4)); await gen('Echoing Truth'); check(num('S.hand.filter(c => c.n === "A").length') === 2 && onBf('B'), 'Echoing Truth: beide Karten mit dem gleichen Namen zurück');
  reset(); await settle(); kiCre('Vampir', 1, 1, {type:'Creature — Vampire'}); mine('Riese', 'Creature — Giant', '', '{5}', 5, 6, 6); await gen('New Blood'); check(has('BOT.bf', 'Riese') && !onBf('Riese'), 'New Blood: übernimmt meinen Riesen');
  reset(); await settle(); ev('BOT.library = [newCard({n:"Gegenzauber", type:"Instant", o:"Counter target spell.", mc:"{U}{U}", cmc:2, img:null}), newCard({n:"Blitz", type:"Instant", o:"", mc:"{R}", cmc:1, img:null})]'); await gen('Merchant Scroll'); check(has('BOT.hand', 'Gegenzauber') && !has('BOT.hand', 'Blitz'), 'Merchant Scroll: blauer Spontanzauber');
  reset(); await settle(); lib(30); kiCre('Riese', 5, 5); await gen("Rishkar's Expertise"); check(num('BOT.hand.length') === 5, `Rishkar's Expertise: fünf Karten (${num('BOT.hand.length')})`);
  reset(); await settle(); ev('BOT.library = Array(9).fill(0).map((_, i) => newCard({n:"W" + i, type:"Basic Land — Forest", o:"", img:null}))'); await gen('Planar Engineering', 5); check(num('BOT.bf.filter(isLand).length') === 7 && num('BOT.gy.filter(isLand).length') === 2, `Planar Engineering: zwei geopfert, vier geholt (${num('BOT.bf.filter(isLand).length')})`);
  reset(); await settle(); ev('BOT.gy.push(newCard({n:"Stein", type:"Artifact", o:"", mc:"{3}", cmc:3, img:null}))'); await gen("Sevinne's Reclamation"); check(has('BOT.bf', 'Stein'), "Sevinne's Reclamation: Artefakt zurück");
  reset(); await settle(); ['X', 'Y', 'Z'].forEach(n => { w.__a = ev('newCard')({n, type:'Sorcery', o:'', mc:'{1}', cmc:1, img:null}); ev('S.hand.push(window.__a)'); }); ev('commit()'); await gen('Go Blank'); check(num('S.hand.length') === 1 && num('S.gy.length') === 0 && num('S.ex.length') >= 2, 'Go Blank: zwei abgeworfen, Friedhof im Exil');
  reset(); await settle(); ev('S.library = Array(30).fill(0).map((_, i) => newCard({n:"B" + i, type:"Land", o:"", img:null})); commit()'); await gen('Maddening Cacophony', 2); check(num('S.gy.length') === 8, `Maddening Cacophony ohne Kicker: acht Karten (${num('S.gy.length')})`);
  reset(); await settle(); { kiCre('Riese', 5, 5); lands(5, 'Basic Land — Mountain'); real('Heat Shimmer'); ev('withBot("bot", () => botCopySpell(0, true))'); await act(); check(num('BOT.bf.filter(c => c.n === "Riese").length') === 2, 'Heat Shimmer: Kopie mit Eile'); }
  // Animate Dead: verlässt die Aura das Spiel, wird die Kreatur geopfert
  reset(); await settle(); { ev('BOT.gy.push(newCard({n:"Riese", type:"Creature — Giant", o:"", mc:"{6}", cmc:6, pw:6, tg:6, img:null}))'); lands(2, 'Basic Land — Swamp'); const a = real('Animate Dead'); cast(a); await act(); check(has('BOT.bf', 'Riese'), 'Animate Dead: Riese im Spiel'); ev('withBot("bot", () => botToZone(BOT.bf.find(c => c.n === "Animate Dead"), "gy"))'); await act(); check(has('BOT.gy', 'Riese'), 'Animate Dead zerstört: Riese geopfert'); }
  // eine KI stirbt in ihrem eigenen Zug: die nächste ist dran (vorher blieb das Spiel stehen)
  reset(); await settle(); { ev('startBot("Zwei", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})), "bot2")'); await act(); ev('BOTS.bot.bf = [newCard({n:"Blüte", type:"Enchantment", o:"At the beginning of your upkeep, you lose 1 life and create a 1/1 black Faerie Rogue creature token with flying.", img:null})]; BOTS.bot.life = 1; BOTS.bot2.life = 20; BOTS.bot.active = true; S.life = 20; TURN = {active:"bot", n:7, starter:me.id, phase:2}'); ev('botRun("bot", () => botTurn())'); for(let i = 0; i < 100 && ev('TURN.active') === 'bot'; i++) await wait(50); check(ev('TURN.active') === 'bot2' && num('BOTS.bot.life') === 0, `KI stirbt im eigenen Zug: ${ev('TURN.active')} ist dran`); }
  { ev('BOTS.bot2.life = 0; BOTS.bot2.bf = []; BOTS.bot.life = 20; TURN = {active:"bot2", n:8, starter:me.id, phase:2}'); ev('botRun("bot2", () => botTurn())'); for(let i = 0; i < 60 && ev('TURN.active') === 'bot2'; i++) await wait(50); check(ev('TURN.active') !== 'bot2', `KI vor Zugbeginn gestorben: ${ev('displayName(TURN.active)')} ist dran`); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
