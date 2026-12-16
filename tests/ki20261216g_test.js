// KI verbessern (16.12.2026, Paket 7): Fetchländer (Evolving Wilds, Fabled Passage, geholte Schock- und Dreifarbenländer getappt), Clue/Food/Expedition Map/Mind Stone/Tormod's Crypt/Wasteland/Karakas, Planeswalker mit grösserem Wortschatz. Kartentext aus oracle_decks.json (Scryfall).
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


  const sac = () => ev('withBot("bot", () => botSacAbils(0))');
  const playLand = n => { w.__l = ev('newCard')({...OD[n], img:null}); ev('BOT.hand = [window.__l]; BOT.landPlayed = false; withBot("bot", () => botPlayLand())'); };
  const libLand = (n, type, o = '') => { w.__x = ev('newCard')({n, type, o, img:null}); ev('BOT.library.push(window.__x)'); };

  // 1: Fetchländer
  if(OD['Evolving Wilds']){ reset(); ev('BOT.library = []'); libLand('Wald', 'Basic Land — Forest'); playLand('Evolving Wilds'); check(has('BOT.gy', 'Evolving Wilds') && ev('BOT.bf.find(c => c.n === "Wald").tap') === true, 'Evolving Wilds: Standardland getappt'); }
  if(OD['Fabled Passage']){ reset(); ev('BOT.library = []'); lands(3, 'Basic Land — Swamp'); libLand('Wald', 'Basic Land — Forest'); playLand('Fabled Passage'); check(ev('BOT.bf.find(c => c.n === "Wald").tap') === false, 'Fabled Passage: mit vier Ländern ungetappt'); }
  { const f = Object.values(OD).find(c => /^\{T\}, Pay 1 life, Sacrifice this land: Search your library for an? Island or Swamp card/m.test(c.o)), tri = OD["Raffine's Tower"]; if(f && tri){ reset(); ev('BOT.library = []'); libLand(tri.n, tri.type, tri.o); playLand(f.n); const x = ev(`BOT.bf.find(c => c.n === ${JSON.stringify(tri.n)})`); check(!!x && x.tap === true && num('BOT.life') === 19, `${f.n}: geholter Triome kommt getappt`); } }
  check(ev('manaOf')({...OD['Evolving Wilds'] || {type:'Land', o:'{T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.'}}) === 0, 'Evolving Wilds gibt selbst kein Mana');
  check(ev('manaOf')({type:'Land', o:''}) === 1 && ev('manaOf')({type:'Basic Land — Forest', o:'({T}: Add {G}.)'}) === 1, 'Land ohne Text und Standardland: 1 Mana');
  // 2: Opfer-Fähigkeiten
  reset(); { lib(9); lands(2, 'Basic Land — Island'); ev('botTokens("Clue", 1)'); sac(); check(toks('Clue') === 0 && num('BOT.hand.length') === 1 && ev('BOT.bf.filter(c => c.tap).length') === 2, 'Clue: {2} gezahlt, Karte gezogen'); }
  reset(); { lands(2, 'Basic Land — Island'); ev('botTokens("Food", 1)'); sac(); check(toks('Food') === 1, 'Food: bei 20 Leben behalten'); ev('BOT.life = 8'); sac(); check(toks('Food') === 0 && num('BOT.life') === 11, 'Food: bei 8 Leben gegessen'); }
  reset(); { lib(3); libLand('Wald', 'Basic Land — Forest'); lands(2, 'Basic Land — Island'); kiReal('Expedition Map'); sac(); check(has('BOT.hand', 'Wald') && has('BOT.gy', 'Expedition Map'), 'Expedition Map: Land auf die Hand'); }
  reset(); { lib(9); lands(3, 'Basic Land — Island'); kiReal('Mind Stone'); sac(); check(has('BOT.bf', 'Mind Stone'), 'Mind Stone: mit drei Ländern behalten'); lands(4, 'Basic Land — Island'); sac(); check(has('BOT.gy', 'Mind Stone') && num('BOT.hand.length') === 1, 'Mind Stone: mit sieben Ländern geopfert'); }
  reset(); { kiReal("Tormod's Crypt"); sac(); check(has('BOT.bf', "Tormod's Crypt"), "Tormod's Crypt: leerer Friedhof, bleibt"); w.__g = ev('newCard')({n:'Riese', type:'Creature — Giant', o:'', mc:'{7}', cmc:7, pw:8, tg:8, img:null}); ev('S.gy.push(window.__g)'); sac(); check(has('S.ex', 'Riese') && num('S.gy.length') === 0, "Tormod's Crypt: mein Friedhof mit grosser Kreatur ins Exil"); }
  reset(); { lib(9); kiReal("Mishra's Bauble"); sac(); check(num('BOT.hand.length') === 0 && num('BOT.delayDraw') === 1, "Mishra's Bauble: geopfert, zieht später"); ev('withBot("bot", () => botUpkeepRules())'); check(num('BOT.hand.length') === 1 && !ev('BOT.delayDraw'), "Mishra's Bauble: Karte im Versorgungssegment"); }
  reset(); { lands(4, 'Basic Land — Island'); kiReal('Wasteland'); mine('Ancient Tomb', 'Land', OD['Ancient Tomb'].o); mine('Wald', 'Basic Land — Forest', ''); sac(); check(inGy('Ancient Tomb') && onBf('Wald') && has('BOT.gy', 'Wasteland'), 'Wasteland zerstört Ancient Tomb'); }
  reset(); { const k = kiReal('Karakas'); mine('Legende', 'Legendary Creature — Giant', 'Flying', '{5}', 5, 5, 5); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); sac(); check(has('S.hand', 'Legende') && onBf('Bär') && k.tap, 'Karakas schickt die legendäre Kreatur zurück'); }
  // 3: Planeswalker und aktivierte Fähigkeiten
  reset(); { const o = kiReal('Oko, Thief of Crowns', {loy:4}); o.c = 4; o.cn = 'loyalty'; ev('withBot("bot", () => botPlaneswalkers())'); check(toks('Food') === 1 && o.c === 6, `Oko +2: Food-Token (${toks('Food')}, ${o.c})`); }
  reset(); { lands(5, 'Basic Land — Island'); kiReal("Karn's Bastion"); const b = kiCre('Bär', 2, 2); b.c = 1; ev('withBot("bot", () => botActivate(0))'); check(b.c === 2, "Karn's Bastion: Proliferate mit Restmana"); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
