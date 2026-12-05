// KI verbessern (05.12.2026): Undying/Persist und Cascade der KI (botToZone, botCascade); Fahrzeuge bemannen (botCrew, crewN, crewedNow, zum Blocken botCrewBlock); Nebel gegen tödliche Angriffe (fogOf, botFog, Mana dafür aufheben in heldInteraction)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const reset = () => { ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.life = 20; S.bf = []; S.hand = []; S.life = 20; botChanged(); commit()'); };
  const own = (n, pw, tg, x = {}) => { w.__b = ev('newCard')({n, type:'Creature — Bear', o:'', pw, tg, cmc:2, img:null, ...x}); ev('BOT.bf.push(window.__b); botChanged()'); return w.__b; };
  const veh = (n, pw, tg, crew) => { w.__b = ev('newCard')({n, type:'Artifact — Vehicle', o:`Crew ${crew} (Tap any number of creatures you control with total power ${crew} or more: This Vehicle becomes an artifact creature until end of turn.)`, pw, tg, cmc:2, img:null}); ev('BOT.bf.push(window.__b); botChanged()'); return w.__b; };
  const crew = () => ev('withBot("bot", () => botCrew())');
  const isC = c => ev('isCreature')(c);

  // 1: Kreatur mit Einsatzverzögerung bemannt das Fahrzeug
  reset(); { const v = veh('Kopter', 3, 3, 1), k = own('Neu', 1, 1); k.sick = true; crew(); check(isC(v) && k.tap, `kranke Kreatur bemannt den Kopter (${isC(v)}, ${k.tap})`); }
  // 2: schwächere angriffsbereite Kreatur bemannt ein stärkeres Fahrzeug
  reset(); { const v = veh('Panzer', 5, 5, 2), k = own('Bär', 2, 2); crew(); check(isC(v) && k.tap, 'Bär (2) bemannt den Panzer (5)'); }
  // 3: stärkere Kreatur bemannt kein schwächeres Fahrzeug
  reset(); { const v = veh('Kopter', 3, 3, 1), k = own('Riese', 4, 4); crew(); check(!isC(v) && !k.tap, 'Riese (4) bleibt Angreifer, Kopter (3) bleibt unbemannt'); }
  // 4: zu wenig Stärke → kein Bemannen
  reset(); { const v = veh('Panzer', 6, 6, 3), k = own('Wicht', 1, 1); k.sick = true; crew(); check(!isC(v) && !k.tap, 'zu wenig Stärke: nichts passiert'); }
  // 5: Fahrzeug, das erst diesen Zug kam, wird nicht bemannt
  reset(); { const v = veh('Kopter', 3, 3, 1), k = own('Neu', 1, 1); v.sick = true; k.sick = true; crew(); check(!isC(v) && !k.tap, 'neues Fahrzeug: nicht bemannt'); }
  // 6: bemanntes Fahrzeug gilt beim Angriff als Kreatur
  reset(); { const v = veh('Kopter', 3, 3, 1), k = own('Neu', 1, 1); k.sick = true; crew(); const atk = ev('withBot("bot", () => botChooseAttackers().map(c => c.n))'); check(atk.includes('Kopter'), `bemannter Kopter greift an (${atk})`); }

  // 7: Nebel – tödlicher Angriff → KI wirkt Fog, kein Schaden
  const lands = k => { for(let i = 0; i < k; i++){ w.__l = ev('newCard')({n:'Wald' + i, type:'Basic Land — Forest', o:'({T}: Add {G}.)', img:null}); ev('BOT.bf.push(window.__l)'); } };
  const mine = (n, pw, tg) => { w.__b = ev('newCard')({n, type:'Creature — Beast', o:'', pw, tg, cmc:3, img:null}); ev('S.bf.push(window.__b); commit()'); return w.__b; };
  const fogCard = () => { w.__h = ev('newCard')({n:'Nebel', type:'Instant', o:'Prevent all combat damage that would be dealt this turn.', mc:'{G}', cmc:1, img:null}); ev('BOT.hand.push(window.__h); botChanged()'); };
  reset(); ev('S.fogs = []; BOT.life = 6'); lands(1); fogCard(); { const a = mine('Riese', 7, 7); w.__a = a;
    const bl = await ev('withBot("bot", () => botDefend([window.__a], false))'); ev('resolveCombat([window.__a], window.__bl0 = new Map(), false)');
    check(ev('BOT.life') === 6 && ev('BOT.gy.some(c => c.n === "Nebel")'), `Nebel gegen tödlichen Angriff (Leben ${ev('BOT.life')})`); }
  // 8: kleiner Angriff → Nebel bleibt auf der Hand
  reset(); ev('S.fogs = []; BOT.life = 20'); lands(1); fogCard(); { const a = mine('Bär', 2, 2); w.__a = a; await ev('withBot("bot", () => botDefend([window.__a], false))');
    check(ev('BOT.hand.some(c => c.n === "Nebel")'), 'kleiner Angriff: Nebel bleibt auf der Hand'); }
  // 9: Galadhrim-Variante (nur Nicht-Elfen) zählt nicht als Nebel
  check(!ev('fogOf(newCard({n:"G", type:"Instant", o:"Prevent all combat damage that would be dealt this turn by non-Elf creatures."}))'), 'nur Nicht-Elfen: kein Nebel für die KI');

  // 10: Mana für Nebel aufheben, wenn meine Kreaturen bedrohlich sind
  reset(); ev('S.fogs = []; BOT.life = 8'); fogCard(); mine('Riese', 5, 5); check(ev('withBot("bot", () => heldInteraction().some(c => c.n === "Nebel"))'), 'Nebel wird zurückgehalten (meine Stärke 5, KI-Leben 8)');
  reset(); ev('BOT.life = 20'); fogCard(); mine('Bär', 2, 2); check(!ev('withBot("bot", () => heldInteraction().some(c => c.n === "Nebel"))'), 'kein Rückhalt bei kleiner Bedrohung');
  // 11: «Each player draws N cards» – auch die KI zieht
  reset(); { ev('S.library = Array(10).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""}))'); const h0 = ev('S.hand.length'), b0 = ev('BOT.hand.length');
    w.__src = ev('newCard')({n:'Rad', type:'Sorcery', o:'Each player draws two cards.', img:null}); await ev('runSteps(parseSteps("Each player draws two cards.", window.__src), window.__src, {})'); await wait(100);
    check(ev('S.hand.length') === h0 + 2 && ev('BOT.hand.length') === b0 + 2, `jeder Spieler zieht zwei (${ev('S.hand.length') - h0}, ${ev('BOT.hand.length') - b0})`); }

  // 12: Fahrzeug zum Blocken bemannen – 1/1 blockt nicht, bemannt aber den 4/4-Panzer, der den 3/3-Angreifer blockt
  reset(); { const v = veh('Panzer', 4, 4, 1), k = own('Wicht', 1, 1); const a = mine('Angreifer', 3, 3); w.__a = a;
    const bl = await ev('withBot("bot", () => botDefend([window.__a], false)).then(m => [...m.values()].map(c => c.n).join())');
    check(bl === 'Panzer' && k.tap, `Panzer bemannt und blockt (${bl}, ${k.tap})`); }
  // 13: kein Bemannen, wenn das Fahrzeug nichts Sinnvolles blocken kann
  reset(); { const v = veh('Kopter', 1, 1, 1), k = own('Wicht', 1, 1); const a = mine('Riese', 6, 6); w.__a = a;
    const bl = await ev('withBot("bot", () => botDefend([window.__a], false)).then(m => [...m.values()].map(c => c.n).join())');
    check(bl === '' && !k.tap && !isC(v), `Kopter 1/1 gegen 6/6: nicht bemannt (${bl})`); }

  // 14: «can only attack alone» – mit anderen Angreifern bleibt sie zu Hause, allein greift sie an
  reset(); { const m = own('Meister', 1, 4); m.o = 'First strike, deathtouch\nThis creature can only attack alone.'; own('Bär', 2, 2); const atk = ev('withBot("bot", () => botChooseAttackers().map(c => c.n).join())');
    check(atk === 'Bär', `nur allein: Bär greift an, Meister bleibt (${atk})`); }
  reset(); { const m = own('Meister', 1, 4); m.o = 'First strike, deathtouch\nThis creature can only attack alone.'; const atk = ev('withBot("bot", () => botChooseAttackers().map(c => c.n).join())');
    check(atk === 'Meister', `allein: Meister greift an (${atk})`); }

  // 15: Undying und Persist der KI
  reset(); { const yw = own('Wolf', 1, 1); yw.o = 'Undying'; ev('withBot("bot", () => botToZone(BOT.bf.find(c => c.n === "Wolf"), "gy"))'); check(ev('BOT.bf.some(c => c.n === "Wolf" && c.c === 1)'), 'KI Undying: Wolf kommt mit +1/+1 zurück');
    ev('withBot("bot", () => botToZone(BOT.bf.find(c => c.n === "Wolf"), "gy"))'); check(ev('BOT.gy.some(c => c.n === "Wolf")'), 'KI Undying: zweites Mal bleibt tot');
    const pk = own('Kelpie', 3, 3); pk.o = 'Persist'; ev('withBot("bot", () => botToZone(BOT.bf.find(c => c.n === "Kelpie"), "gy"))'); check(ev('BOT.bf.some(c => c.n === "Kelpie" && c.c === -1)') && ev('power(BOT.bf.find(c => c.n === "Kelpie"))') === 2, 'KI Persist: Kelpie kommt mit -1/-1 zurück'); }
  // 16: Cascade der KI
  reset(); { ev('BOT.library = [newCard({n:"Insel", type:"Basic Land — Island", o:""}), newCard({n:"Bär", type:"Creature — Bear", o:"", pw:2, tg:2, cmc:2, mc:"{1}{G}"}), newCard({n:"Rest", type:"Instant", o:"", cmc:1})]');
    for(let i = 0; i < 3; i++){ w.__l = ev('newCard')({n:'Wald' + i, type:'Basic Land — Forest', o:'({T}: Add {G}.)', img:null}); ev('BOT.bf.push(window.__l)'); }
    w.__h = ev('newCard')({n:'Kaskade', type:'Sorcery', o:'Cascade\nKaskade deals 1 damage to each opponent.', mc:'{2}{G}', cmc:3, img:null}); ev('BOT.hand.push(window.__h); botChanged()');
    ev('withBot("bot", () => botCastHeur(BOT.hand.find(c => c.n === "Kaskade")))'); check(ev('BOT.bf.some(c => c.n === "Bär")') && ev('BOT.library.some(c => c.n === "Insel")'), `KI Cascade: Bär gratis, Insel unten (${ev('BOT.bf.map(c => c.n).join()')})`); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
