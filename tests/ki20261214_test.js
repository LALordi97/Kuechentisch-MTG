// KI verbessern (14.12.2026): Peer into the Abyss, Ghostly Flicker, Will of the Sultai, Ringsight u. a. Kartentext aus oracle_decks.json (Scryfall).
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

  // 1: Peer into the Abyss auf sich selbst (viel Leben, leere Hand)
  reset(); { lib(20); lands(7, 'Basic Land — Swamp'); real('Peer into the Abyss');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.life') === 10 && ev('BOT.hand.length') === 10 && ev('BOT.gy.some(c => c.n === "Peer into the Abyss")'), `Peer into the Abyss: KI zieht 10, verliert 10 (Leben ${ev('BOT.life')}, Hand ${ev('BOT.hand.length')})`); }
  // 2: nicht bei wenig Leben
  reset(); { lib(20); lands(7, 'Basic Land — Swamp'); real('Peer into the Abyss'); ev('BOT.life = 9');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Peer into the Abyss")') && ev('BOT.life') === 9, 'Peer into the Abyss: bei 9 Leben nicht'); }
  // 3: gegen mich bei 1 Leben
  reset(); { lib(5); lands(7, 'Basic Land — Swamp'); real('Peer into the Abyss'); ev('S.life = 1; S.library = Array(6).fill(0).map(() => newCard({n:"Forest", type:"Basic Land — Forest", o:"", img:null}))');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('S.life') === 0 && ev('S.hand.length') === 3, `Peer into the Abyss: gegen mich, Leben 1 → ${ev('S.life')}, ich ziehe ${ev('S.hand.length')}`); }

  // 4: Ghostly Flicker am Ende meines Zuges: Kreatur mit «draw a card» und getapptes Land
  reset(); { lib(10); lands(3, 'Basic Land — Island'); real('Ghostly Flicker');
    kiCre('Seher', 1, 1, {type:'Creature — Human Wizard', o:'When this creature enters, draw a card.', mc:'{1}{U}', cmc:2}); kiCre('Klotz', 3, 3);
    ev('TURN = {active:me.id, n:30, starter:BOT_ID, phase:4}'); const h0 = ev('BOT.hand.length');
    ev('withBot("bot", () => botEotPlays())'); await wait(50);
    check(ev('BOT.gy.some(c => c.n === "Ghostly Flicker")'), 'Ghostly Flicker: gewirkt am Ende meines Zuges');
    check(ev('BOT.hand.length') === h0, `Ghostly Flicker: Seher zieht eine Karte (Hand ${h0} → ${ev('BOT.hand.length')}, Flicker selbst weg)`);
    check(ev('BOT.bf.filter(c => /Seher/.test(c.n)).length') === 1 && ev('BOT.bf.filter(isLand).length') === 3, 'Ghostly Flicker: Seher und Land wieder im Spiel'); }
  // 5: ohne Eintritts-Auslöser nicht
  reset(); { lib(10); lands(3, 'Basic Land — Island'); real('Ghostly Flicker'); kiCre('Klotz', 3, 3);
    ev('TURN = {active:me.id, n:30, starter:BOT_ID, phase:4}');
    ev('withBot("bot", () => botEotPlays())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Ghostly Flicker")'), 'Ghostly Flicker: ohne Eintritts-Auslöser bleibt er auf der Hand'); }

  // 6: Will of the Sultai ohne Commander: Marken und Trampelschaden auf die beste Kreatur
  reset(); { lib(10); lands(5, 'Basic Land — Forest'); real('Will of the Sultai'); const g = kiCre('Riese', 4, 4); kiCre('Wicht', 1, 1, {type:'Creature — Spirit', mc:'{B}', cmc:1});
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev(`BOT.bf.find(c => c.n === "Riese").c`) === 5 && ev(`kwHas(BOT.bf.find(c => c.n === "Riese"), "trample")`), `Will of the Sultai: 5 Marken und Trampelschaden auf Riese (${ev('BOT.bf.find(c => c.n === "Riese").c')})`);
    check(ev('BOT.library.length') === 10, 'Will of the Sultai: ohne Commander nur ein Modus (kein Mahlen)'); }
  // 7: mit Commander beides
  reset(); { lib(15); lands(5, 'Basic Land — Forest'); ev('BOT.gy.push(newCard({n:"Swamp", type:"Basic Land — Swamp", o:"", img:null}))'); real('Will of the Sultai'); kiCre('Anführer', 3, 3, {type:'Legendary Creature — Snake', cmdr:true});
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.library.length') === 12 && ev('BOT.bf.filter(isLand).length') === 9, `Will of the Sultai (Commander): mahlt 3, Swamp + 3 Inseln zurück (Länder ${ev('BOT.bf.filter(isLand).length')})`);
    check(ev(`BOT.bf.find(c => c.n === "Anführer").c`) === 9, `Will of the Sultai (Commander): Marken = Länder nach dem Zurückholen (Modi der Reihe nach) (${ev('BOT.bf.find(c => c.n === "Anführer").c')})`); }

  // 8: Ringsight – nur Karten, die eine Farbe mit einer legendären Kreatur teilen
  reset(); { lands(2, 'Basic Land — Island'); lands(2, 'Basic Land — Swamp'); real('Ringsight'); kiCre('Legende', 2, 2, {type:'Legendary Creature — Human', mc:'{U}{B}', cmc:2});
    ev('BOT.library = [newCard({n:"Roter Drache", type:"Creature — Dragon", o:"Flying", mc:"{4}{R}{R}", cmc:6, pw:6, tg:6, img:null}), newCard({n:"Blaue Sphinx", type:"Creature — Sphinx", o:"Flying", mc:"{2}{U}{U}", cmc:4, pw:4, tg:4, img:null}), ...Array(5).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:"", img:null}))]');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Blaue Sphinx")') && !ev('BOT.hand.some(c => c.n === "Roter Drache")'), `Ringsight: holt die blaue Sphinx (${ev('BOT.hand.map(c => c.n).join(",")')})`); }
  reset(); { lands(3, 'Basic Land — Island'); real('Ringsight'); kiCre('Riese', 2, 2);
    check(!ev('withBot("bot", () => tutorOf(BOT.hand[0]).want(newCard({n:"X", type:"Creature — X", o:"", mc:"{U}", cmc:1, img:null})))'), 'Ringsight: ohne legendäre Kreatur nichts'); }

  // 9: Orim's Chant mit Kicker zu Beginn meines Zuges gegen bedrohliche Angreifer
  reset(); { lands(2, 'Basic Land — Plains'); real("Orim's Chant"); ev('BOT.life = 8'); mine('Troll', 'Creature — Troll', '', '{2}{G}', 3, 5, 5); mine('Wurm', 'Creature — Wurm', '', '{3}{G}', 4, 4, 4);
    ev('S.bf.forEach(c => { c.sick = false; })'); ev('setTurn({active:me.id, n:31, starter:BOT_ID, phase:0})'); await wait(50);
    check(ev('BOT.gy.some(c => c.n === "Orim\'s Chant")'), `Orim's Chant: gewirkt in meiner Versorgung (${ev('BOT.log ? "" : ""')})`);
    check(ev('S.castLock && S.castLock.key === turnKey() && S.castLock.all'), "Orim's Chant: ich darf diesen Zug keine Zauber wirken");
    check(ev('(S.locks || []).some(l => l.noAttack && l.key === turnKey())'), "Orim's Chant: Kicker – keine Angriffe diesen Zug");
    check(ev('BOT.bf.filter(c => isLand(c) && c.tap).length') === 2, "Orim's Chant: mit Kicker {W}{W} bezahlt"); }
  // 10: ohne Kicker-Mana oder ohne Bedrohung nicht
  reset(); { lands(1, 'Basic Land — Plains'); real("Orim's Chant"); ev('BOT.life = 8'); mine('Troll', 'Creature — Troll', '', '{2}{G}', 3, 9, 9); ev('S.bf.forEach(c => { c.sick = false; })');
    ev('setTurn({active:me.id, n:31, starter:BOT_ID, phase:0})'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Orim\'s Chant")'), "Orim's Chant: ohne Kicker-Mana bleibt er auf der Hand"); }
  reset(); { lands(2, 'Basic Land — Plains'); real("Orim's Chant"); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); ev('S.bf.forEach(c => { c.sick = false; })');
    ev('setTurn({active:me.id, n:31, starter:BOT_ID, phase:0})'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Orim\'s Chant")'), "Orim's Chant: gegen einen 2/2 bei 20 Leben nicht"); }

  // 11: Break the Ice gegen mein Tron-Land, nicht gegen eine Grundinsel
  reset(); { lands(2, 'Basic Land — Swamp'); real('Break the Ice'); mine('Island', 'Basic Land — Island', '({T}: Add {U}.)', '', 0); mine("Urza's Tower", 'Land — Urza’s Power-Plant Tower', '{T}: Add {C}. If you control an Urza\'s Mine and an Urza\'s Power-Plant, add {C}{C}{C} instead.', '', 0);
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('S.gy.some(c => c.n === "Urza\'s Tower")') && ev('S.bf.some(c => c.n === "Island")'), `Break the Ice: Urza's Tower zerstört (${ev('S.gy.map(c => c.n).join(",")')})`); }
  reset(); { lands(2, 'Basic Land — Swamp'); real('Break the Ice'); mine('Island', 'Basic Land — Island', '({T}: Add {U}.)', '', 0);
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Break the Ice")'), 'Break the Ice: gegen eine Grundinsel nicht'); }

  // 12: Veil of Summer ist für die KI kein einfaches Kartenziehen (nur, wenn ein Gegner blau/schwarz gewirkt hat)
  reset(); { lands(1, 'Basic Land — Forest'); real('Veil of Summer');
    check(ev('withBot("bot", () => drawCount(BOT.hand[0]))') === 0, 'Veil of Summer: drawCount 0');
    ev('TURN = {active:me.id, n:30, starter:BOT_ID, phase:4}'); ev('withBot("bot", () => botEotPlays())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Veil of Summer")'), 'Veil of Summer: nicht als Kartenziehen am Ende meines Zuges gewirkt'); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK');
  process.exit(0);
})();
