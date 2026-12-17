// KI verbessern (17.12.2026, Paket 5): die KI hält sich an Dauereffekte (Torpor Orb, Trinisphere, Blood Moon, Grafdigger's Cage, Pithing Needle, Ensnaring Bridge, Deafening Silence …) und nutzt ihre eigenen (kein Handlimit, Länder und Zauber aus dem Friedhof, doppelter Schaden, Academy Manufactor). Kartentext aus oracle_decks.json (Scryfall).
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


  const R = (n, x = {}) => { mine(n, OD[n].type, OD[n].o, OD[n].mc, OD[n].cmc, 3, 3); Object.assign(w.__m, x); return w.__m; }, W = e => ev(`withBot("bot", () => ${e})`);
  const fresh = async () => { reset(); await settle(); ev('BOT.hand = []; BOT._ldN = null; BOT.landPlayed = false; S.ex = []; BOT.ex = []; BOT._gyT = null; S.oppNc = null; Object.keys(OPP_COUNT).forEach(k => delete OPP_COUNT[k])'); };
  const giant = () => ev('BOT.gy.push(newCard({n:"Riese", type:"Creature — Giant", o:"", mc:"{6}", cmc:6, pw:6, tg:6, img:null}))');
  const can = c => { w.__c = c; return !!W('castPlan(window.__c)'); }, locked = c => { w.__c = c; return W('botCastLocked(window.__c)'); };

  // 1: Regeln gegen die KI
  await fresh(); lib(9); R('Torpor Orb'); w.__e = kiCre('Elfe', 1, 1, {o:'When this creature enters, draw a card.'}); W('botEtb(window.__e)'); check(num('BOT.hand.length') === 0, 'Torpor Orb: kein Eintritts-Auslöser');
  await fresh(); lands(2, 'Basic Land — Forest'); const tri = R('Trinisphere'), elf = hand('Elf', 'Creature — Elf', '{G}', 1, '', {pw:1, tg:1}); check(!can(elf), 'Trinisphere: ein Elf kostet drei'); tri.tap = true; check(can(elf), 'Trinisphere getappt: wieder eins');
  await fresh(); R('Blood Moon'); w.__l = ev('newCard')({n:'Tropical', type:'Land — Forest Island', o:'({T}: Add {G} or {U}.)', img:null}); ev('BOT.bf.push(window.__l)'); check(String(W('srcColors(window.__l)')) === 'R', 'Blood Moon: nur rotes Mana');
  await fresh(); R("Grafdigger's Cage"); lands(3, 'Basic Land — Swamp'); giant(); W('botReanimate(0)'); cast(real('Animate Dead')); await act(); check(!has('BOT.bf', 'Riese'), "Grafdigger's Cage: keine Wiederbelebung");
  await fresh(); R('Pithing Needle', {chosen:'Griselbrand'}); kiBot('Griselbrand', {pw:7, tg:7}); lib(30); W('botActMore(0)'); check(num('BOT.hand.length') === 0, 'Pithing Needle: Griselbrand gesperrt');
  await fresh(); R('Null Rod'.length && OD['Null Rod'] ? 'Null Rod' : 'Collector Ouphe'); { const s = ev('newCard')({n:'Sol Ring', type:'Artifact', o:'{T}: Add {C}{C}.', img:null}); w.__s = s; ev('BOT.bf.push(window.__s)'); check(W('manaUnits().length') === 0, 'Null Rod: Manasteine geben kein Mana'); }
  await fresh(); R('Ensnaring Bridge'); w.__a = kiCre('Riese', 5, 5); check(W('botChooseAttackers().length') === 0, 'Ensnaring Bridge: greift nicht an'); ev('for(let i = 0; i < 5; i++) S.hand.push(newCard({n:"H", type:"Land", o:"", img:null}))'); check(W('botChooseAttackers().length') === 1, 'mit fünf Handkarten schon');
  await fresh(); R('Deafening Silence'); { const z = hand('Z', 'Sorcery', '{0}', 0), k = hand('K', 'Creature — Elf', '{0}', 0, '', {pw:1, tg:1}); check(!locked(z), 'Deafening Silence: erster Nichtkreaturzauber erlaubt'); const y = hand('Y', 'Artifact', '{0}', 0); cast(y); check(locked(z) && !locked(k), 'zweiter nicht, Kreaturen schon'); }
  await fresh(); R('Voice of Victory'); { const z = hand('Blitz', 'Instant', '{R}', 1); check(!locked(z), 'Voice of Victory: im eigenen Zug darf die KI wirken'); ev('TURN.active = me.id'); check(locked(z), 'in meinem nicht'); }
  await fresh(); R('Drannith Magistrate'); { w.__z = ev('newCard')({n:'Kommandant', type:'Legendary Creature — Elf', o:'', mc:'{G}', cmc:1, pw:1, tg:1, cmdr:true, img:null}); ev('BOT.cz = [window.__z]'); check(locked(w.__z), 'Drannith Magistrate: kein Commander'); ev('BOT.cz = []'); }
  await fresh(); R('Damping Sphere'); w.__l = ev('newCard')({...OD['Ancient Tomb'], img:null}); ev('BOT.bf.push(window.__l)'); check(W('manaUnits().length') === 1, 'Damping Sphere: Ancient Tomb gibt eins');
  // 2: eigene Dauereffekte der KI
  await fresh(); { const c = kiBot('Psychosis Crawler', {}); hand('A', 'Sorcery', '', 1); hand('B', 'Sorcery', '', 1); check(P(c) === 2, `Psychosis Crawler: Handkarten der KI (${P(c)})`); }
  await fresh(); { kiBot('Avacyn, Angel of Hope', {pw:8, tg:8}); const x = kiCre('Bär', 2, 2); check(ev('kwHas')(x, 'indestructible'), 'Avacyn: andere Kreaturen unzerstörbar'); }
  await fresh(); { kiBot('Twinflame Tyrant', {pw:3, tg:5}); W('botHurt(me.id, 2, {n:"x"})'); check(num('S.life') === 16, `Twinflame Tyrant: doppelter Schaden (${num('S.life')})`); }
  await fresh(); { kiBot('Academy Manufactor', {pw:1, tg:3}); tokn('Treasure'); check(toks('Treasure') === 1 && toks('Food') === 1 && toks('Clue') === 1, 'Academy Manufactor: je eines'); }
  await fresh(); { lib(9); kiBot('Quantum Riddler', {pw:4, tg:6}); W('botDraw(1)'); check(num('BOT.hand.length') === 2, 'Quantum Riddler: eine Karte mehr'); W('botDraw(1)'); check(num('BOT.hand.length') === 3, 'ab zwei Handkarten nicht'); }
  await fresh(); { kiBot('Icetill Explorer', {pw:2, tg:4}); ev('BOT.library = Array(9).fill(0).map(() => newCard({n:"Bär", type:"Creature — Bear", o:"", img:null})); BOT.gy.push(newCard({n:"Sumpf", type:"Basic Land — Swamp", o:"", img:null}))'); W('botPlayLand()'); check(has('BOT.bf', 'Sumpf') && !has('BOT.gy', 'Sumpf'), 'Icetill Explorer: Land aus dem Friedhof'); }
  await fresh(); { lands(1, 'Basic Land — Swamp'); w.__g = ev('newCard')({...OD['Gravecrawler'], pw:2, tg:1, img:null}); ev('BOT.gy.push(window.__g)'); W('botGyCast(0)'); check(!has('BOT.bf', 'Gravecrawler'), 'Gravecrawler: ohne Zombie nicht'); kiCre('Zombie', 2, 2, {type:'Creature — Zombie'}); W('botGyCast(0)'); await act(); check(has('BOT.bf', 'Gravecrawler'), 'mit Zombie aus dem Friedhof'); }
  await fresh(); { lands(8, 'Basic Land — Swamp'); kiBot('Muldrotha, the Gravetide', {pw:6, tg:6}); ['A1', 'A2'].forEach(n => { w.__g = ev('newCard')({n, type:'Artifact', o:'', mc:'{1}', cmc:1, img:null}); ev('BOT.gy.push(window.__g)'); }); giant(); W('botGyCast(0)'); await act(); check(num('BOT.bf.filter(c => /^A/.test(c.n)).length') === 1, 'Muldrotha: pro Zug ein Artefakt aus dem Friedhof'); }
  // 3: Pithing Needle der KI nennt meine beste Karte, Emblem-Knopf beim Gegner
  await fresh(); { mine('Wald', 'Basic Land — Forest', '({T}: Add {G}.)'); mine('Griselbrand', OD['Griselbrand'].type, OD['Griselbrand'].o, OD['Griselbrand'].mc, 8, 7, 7); lands(1, 'Basic Land — Forest'); const n = hand('Pithing Needle', 'Artifact', '{1}', 1, OD['Pithing Needle'].o); cast(n); ev('botChanged()'); await act(); check(n.chosen === 'Griselbrand', `Pithing Needle der KI nennt ${n.chosen}`); check(ev('others.bot.bf.some(x => x.n === "Pithing Needle" && x.chosen === "Griselbrand")'), 'die Wahl steht im öffentlichen Spielstand'); }
  await fresh(); { ev('BOT.emb = [newCard({n:"Emblem (Teferi)", type:"Emblem", o:"Whenever you draw a card, exile target permanent an opponent controls."})]; botChanged(); commit()'); await act(); check([...d.querySelectorAll('#opps button')].some(b => b.textContent === 'Emblem' && /exile target permanent/.test(b.title)), 'Emblem der KI ist sichtbar'); ev('BOT.emb = []'); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
