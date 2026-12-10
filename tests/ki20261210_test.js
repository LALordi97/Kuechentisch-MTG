// KI verbessern (10.12.2026): X-Zauber der KI – grösstes bezahlbares X statt X = 0 (castPlan, botXMax, xo); Token-Zauber der KI (tokenSpellOf); Sagas der KI (botSagaTurn); Removal/Brand gegen meine Planeswalker (remPool); Evoke der KI (botEvoke, Solitude-Text aus oracle_decks.json); Convoke der KI (botConvokePlan); Kicker der KI (botKickText; Burst Lightning, Bloodchief's Thirst aus oracle_decks.json); Delve der KI (botDelvePlan, Treasure Cruise und Murktide Regent aus oracle_decks.json); Testkarten nur mit dem jeweiligen Text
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
  const reset = () => { ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.life = 20; S.bf = []; S.hand = []; S.life = 20; TURN = {active:BOT_ID, n:30, starter:BOT_ID, phase:2}; botChanged(); commit()'); };
  const land = n => { w.__l = ev('newCard')({n, type:'Basic Land — Mountain', o:'', img:null}); ev('BOT.bf.push(window.__l)'); };
  const card = (n, type, o, mc, pw, tg) => { w.__h = ev('newCard')({n, type, o, mc, cmc:0, pw, tg, img:null}); ev('BOT.hand.push(window.__h); botChanged()'); return w.__h; };
  const lands = k => { for(let i = 0; i < k; i++) land('Berg' + i); };

  // 1: Brand mit X – grösstes X, Schaden geht ins Gesicht
  reset(); { lands(4); const b = card('X-Brand', 'Sorcery', 'X-Brand deals X damage to any target.', '{X}{R}');
    const plan = ev('withBot("bot", () => castPlan(window.__h))');
    check(plan && b.lastX === 3, `X-Brand: mit 4 Bergen X = 3 (${b.lastX})`);
    check(ev('withBot("bot", () => burnFace(window.__h))') === 3, 'X-Brand: Heuristik rechnet mit 3 Schaden');
    ev('withBot("bot", () => botCastHeur(window.__h, "", {face:true}))'); await wait(50);
    check(ev('S.life') === 17, `X-Brand: 3 Schaden an mich (${20 - ev('S.life')})`);
    check(ev('BOT.bf.filter(c => c.tap).length') === 4, 'X-Brand: alle vier Berge getappt'); }

  // 2: X-Kreatur mit {X}{X} – Marken nach X, nie mit X = 0
  reset(); { lands(1); const k = card('X-Konstrukt', 'Artifact Creature — Construct', 'This creature enters with X +1/+1 counters on it.', '{X}{X}', 0, 0);
    check(!ev('withBot("bot", () => castPlan(window.__h))'), 'X-Konstrukt: mit einem Land nicht (X wäre 0)');
    lands(4); check(ev('withBot("bot", () => castPlan(window.__h))') && k.lastX === 2, `X-Konstrukt: mit 5 Ländern X = 2 ({X}{X}) (${k.lastX})`);
    ev('withBot("bot", () => botCastHeur(window.__h, ""))'); await wait(50);
    check(ev('BOT.bf.includes(window.__h)') && k.c === 2 && ev('power(window.__h)') === 2, `X-Konstrukt: kommt mit 2 Marken als 2/2 (${k.c})`);
    check(ev('BOT.bf.filter(c => c.tap).length') === 4, 'X-Konstrukt: vier Länder getappt, eins bleibt'); }

  // 3: Removal mit X – Schadenshöhe für die Zielwahl
  reset(); { lands(3); card('X-Strahl', 'Instant', 'X-Strahl deals X damage to target creature.', '{X}{R}');
    const r = ev('withBot("bot", () => removalOf(window.__h))');
    check(r && r.kind === 'damage' && r.amount === 2, `X-Strahl: Removal mit 2 Schaden bei 3 Ländern (${JSON.stringify(r)})`); }

  // 4: Karten ohne X in den Kosten bleiben unverändert
  reset(); { lands(2); const z = card('Zähler', 'Creature — Elf', 'Whenever you cast a spell, put X +1/+1 counters on this creature, where X is that spell\'s mana value.', '{1}{R}', 1, 1);
    check(ev('xo(window.__h)') === z.o, 'xo: «where X is» bleibt unverändert'); check(ev('withBot("bot", () => !!castPlan(window.__h))'), 'Zähler: normal bezahlbar'); }

  // 5: Token-Hexerei – KI wirkt sie im zweiten Hauptsegment und erhält die Token
  reset(); { lands(3); card('Alarm-Test', 'Sorcery', 'Create two 1/1 white Soldier creature tokens with flying.\nFlashback {1}{B}', '{1}{W}');
    check(!!ev('tokenSpellOf(window.__h)'), 'Token-Hexerei: erkannt (Flashback-Zeile stört nicht)');
    ev('BOT.bf.forEach(c => { if(/Berg/.test(c.n)) c.type = "Basic Land — Plains"; })');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    const toks = ev('BOT.bf.filter(c => c.tok && isCreature(c)).length');
    check(toks === 2 && ev('BOT.gy.some(c => c.n === "Alarm-Test")'), `Token-Hexerei: zwei Token, Karte im Friedhof (${toks})`); }
  // 6: Token mit X und Leben
  reset(); { lands(4); ev('BOT.bf.forEach(c => { c.type = "Basic Land — Plains"; })'); card('X-Ruf', 'Sorcery', 'Create X 1/1 white Spirit creature tokens. You gain 2 life.', '{X}{W}');
    ev('withBot("bot", () => botCastHeur(window.__h, ""))'); await wait(50);
    check(ev('BOT.bf.filter(c => c.tok).length') === 3 && ev('BOT.life') === 22, `X-Ruf: drei Token (X = 3) und 2 Leben (${ev('BOT.bf.filter(c => c.tok).length')}, ${ev('BOT.life')})`);
    card('Gemischt', 'Sorcery', 'Create a 1/1 white Spirit creature token. Draw a card.', '{W}');
    check(!ev('tokenSpellOf(window.__h)'), 'Gemischter Text (Token und Ziehen) wird nicht als Token-Zauber behandelt'); }

  // 7: Saga der KI – Kapitel I beim Eintreten, II und III in ihren nächsten Zügen, dann geopfert
  reset(); { lands(3); ev('BOT.bf.forEach(c => { c.type = "Basic Land — Plains"; })');
    const sg = card('Test-Saga', 'Enchantment — Saga', '(As this Saga enters and after your draw step, add a lore counter. Sacrifice after III.)\nI — Create a 1/1 white Soldier creature token.\nII, III — You gain 2 life.', '{1}{W}');
    ev('withBot("bot", () => botCastHeur(window.__h, ""))'); await wait(50);
    check(ev('BOT.bf.includes(window.__h)') && sg.c === 1 && ev('BOT.bf.filter(c => c.tok).length') === 1, `Saga: Kapitel I beim Eintreten – ein Token (${sg.c}, ${ev('BOT.bf.filter(c => c.tok).length')})`);
    ev('withBot("bot", () => botSagaTurn())'); check(sg.c === 2 && ev('BOT.life') === 22, `Saga: Kapitel II – 2 Leben (${ev('BOT.life')})`);
    ev('withBot("bot", () => botSagaTurn())'); check(ev('BOT.life') === 24 && !ev('BOT.bf.includes(window.__h)') && ev('BOT.gy.includes(window.__h)'), `Saga: Kapitel III – 2 Leben, dann geopfert (${ev('BOT.life')})`); }

  // 8: Brand «any target» gegen meinen Planeswalker, wenn der Schaden die Loyalität erreicht
  reset(); { lands(1); w.__pw = ev('newCard')({n:'Test-Walker', type:'Legendary Planeswalker — Test', o:'+1: Draw a card.', mc:'{2}{U}{U}', cmc:4, loy:3, img:null}); w.__pw.c = 3; w.__pw.cn = 'loyalty'; ev('S.bf.push(window.__pw); commit()');
    card('Blitz-Test', 'Instant', 'Blitz-Test deals 3 damage to any target.', '{R}');
    const r = ev('removalOf(window.__h)'); check(r && r.pw, 'Brand «any target»: auch Planeswalker');
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.gy.includes(window.__pw)') && ev('BOT.gy.some(c => c.n === "Blitz-Test")'), 'KI: Brand tötet meinen Planeswalker mit 3 Loyalität'); }
  reset(); { lands(1); w.__pw = ev('newCard')({n:'Test-Walker', type:'Legendary Planeswalker — Test', o:'+1: Draw a card.', mc:'{2}{U}{U}', cmc:4, loy:5, img:null}); w.__pw.c = 5; w.__pw.cn = 'loyalty'; ev('S.bf.push(window.__pw); commit()');
    card('Blitz-Test', 'Instant', 'Blitz-Test deals 3 damage to any target.', '{R}');
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.bf.includes(window.__pw)') && ev('BOT.hand.some(c => c.n === "Blitz-Test")'), 'KI: 3 Schaden reichen nicht für 5 Loyalität – Brand bleibt auf der Hand'); }
  reset(); { lands(2); w.__pw = ev('newCard')({n:'Test-Walker', type:'Legendary Planeswalker — Test', o:'+1: Draw a card.', mc:'{2}{U}{U}', cmc:4, loy:4, img:null}); w.__pw.c = 4; w.__pw.cn = 'loyalty'; ev('S.bf.push(window.__pw); commit()');
    card('Mord-Test', 'Instant', 'Destroy target creature or planeswalker.', '{1}{B}'); ev('BOT.bf.forEach(c => { c.type = "Basic Land — Swamp"; })');
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.gy.includes(window.__pw)'), 'KI: «Destroy target creature or planeswalker» trifft meinen Planeswalker'); }

  // 9: Evoke – Solitude für eine weisse Karte aus der Hand gegen meine grösste Kreatur
  reset(); { w.__so = ev('newCard')({...OD['Solitude'], pw:3, tg:2, img:null}); ev('BOT.hand.push(window.__so)');
    card('Weisse Karte', 'Instant', 'You gain 1 life.', '{W}');
    const r = mine => { w.__r = ev('newCard')({n:mine, type:'Creature — Giant', o:'', mc:'{2}{G}', cmc:3, pw:4, tg:4, img:null}); ev('S.bf.push(window.__r); commit()'); return w.__r; };
    const g = r('Riese');
    check(ev('JSON.stringify(botEvokeCost(window.__so))') === '{"col":"W"}', 'Solitude: Evoke-Kosten «weisse Karte» erkannt');
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.ex.includes(window.__r)') && ev('BOT.gy.includes(window.__so)') && ev('BOT.ex.some(c => c.n === "Weisse Karte")'), `KI: Solitude mit Evoke – Riese verbannt, Solitude geopfert, weisse Karte verbannt (${ev('S.ex.map(c=>c.n)')}, ${ev('BOT.gy.map(c=>c.n)')})`);
    check(ev('S.life') === 24, `Solitude: ich erhalte Leben in Höhe der Stärke (${ev('S.life')})`); }
  reset(); { w.__so = ev('newCard')({...OD['Solitude'], pw:3, tg:2, img:null}); ev('BOT.hand.push(window.__so)');
    card('Rote Karte', 'Instant', 'You gain 1 life.', '{R}'); w.__r = ev('newCard')({n:'Riese', type:'Creature — Giant', o:'', mc:'{2}{G}', cmc:3, pw:4, tg:4, img:null}); ev('S.bf.push(window.__r); commit()');
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.bf.includes(window.__r)') && ev('BOT.hand.includes(window.__so)'), 'KI: ohne weisse Karte kein Evoke'); }

  // 10: Delve – Treasure Cruise mit 3 Ländern und 5 Friedhofskarten
  reset(); { lands(3); ev('BOT.bf.forEach(c => { c.type = "Basic Land — Island"; })');
    ev('BOT.gy = [...Array(4).fill(0).map((_, i) => newCard({n:"Land " + i, type:"Basic Land — Island", o:""})), newCard({n:"Alter Spruch", type:"Instant", o:""})]');
    w.__tc = ev('newCard')({...OD['Treasure Cruise'], img:null}); ev('BOT.hand.push(window.__tc)');
    const plan = ev('withBot("bot", () => castPlan(window.__tc))');
    check(plan && plan.delve === 5, `Treasure Cruise: {7}{U} mit 3 Ländern – 5 Karten Delve (${plan && plan.delve})`);
    const h = ev('BOT.hand.length'), lib = ev('BOT.library.length');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.gy.filter(c => c.n !== "Treasure Cruise").length') === 0 && ev('BOT.ex.length') >= 5 && ev('BOT.library.length') === lib - 3, `Treasure Cruise: Friedhof verbannt, drei Karten gezogen (${ev('BOT.gy.map(c=>c.n)')}, ${lib - ev('BOT.library.length')})`); }
  // Murktide Regent: Spontanzauber/Hexereien zuerst, Marken dafür
  reset(); { lands(2); ev('BOT.bf.forEach(c => { c.type = "Basic Land — Island"; })');
    ev('BOT.gy = [newCard({n:"Spruch A", type:"Instant", o:""}), newCard({n:"Spruch B", type:"Sorcery", o:""}), ...Array(5).fill(0).map((_, i) => newCard({n:"Land " + i, type:"Basic Land — Island", o:""}))]');
    w.__mr = ev('newCard')({...OD['Murktide Regent'], pw:3, tg:3, img:null}); ev('BOT.hand.push(window.__mr)');
    ev('withBot("bot", () => botCastHeur(window.__mr, ""))'); await wait(50);
    check(ev('BOT.bf.includes(window.__mr)') && w.__mr.c === 2, `Murktide Regent: beide Sprüche verbannt, 2 Marken (${w.__mr.c})`); }

  // 11: Convoke – generisches Mana mit ungetappten Kreaturen
  reset(); { lands(1); ev('BOT.bf.forEach(c => { c.type = "Basic Land — Forest"; })');
    const bears = [1, 2, 3].map(i => { w.__b = ev('newCard')({n:'Bär ' + i, type:'Creature — Bear', o:'', pw:i, tg:2, img:null}); ev('BOT.bf.push(window.__b)'); return w.__b; });
    const k = card('Konvoke-Riese', 'Creature — Giant', 'Convoke', '{3}{G}', 5, 5);
    const plan = ev('withBot("bot", () => castPlan(window.__h))');
    check(plan && plan.convoke && plan.convoke.length === 3, `Konvoke-Riese: {3}{G} mit einem Wald und drei Bären (${plan && plan.convoke && plan.convoke.length})`);
    ev('withBot("bot", () => botCastHeur(window.__h, ""))'); await wait(50);
    check(ev('BOT.bf.includes(window.__h)') && bears.every(b => b.tap), 'Konvoke-Riese: im Spiel, Bären getappt');
    card('Zu teuer', 'Creature — Giant', 'Convoke', '{6}{G}', 7, 7); check(!ev('withBot("bot", () => castPlan(window.__h))'), 'Convoke: ohne genug Kreaturen nicht bezahlbar'); }

  // 12: Kicker – Burst Lightning mit 5 Ländern gekickt (4 Schaden), mit 1 Land 2 Schaden
  reset(); { lands(1); w.__bl = ev('newCard')({...OD['Burst Lightning'], img:null}); ev('BOT.hand.push(window.__bl)');
    let r = ev('withBot("bot", () => removalOf(window.__bl))'); check(r && r.amount === 2, `Burst Lightning: mit einem Land 2 Schaden (${r && r.amount})`);
    lands(4); r = ev('withBot("bot", () => removalOf(window.__bl))'); check(r && r.amount === 4, `Burst Lightning: mit 5 Ländern gekickt 4 Schaden (${r && r.amount})`);
    w.__r = ev('newCard')({n:'Riese', type:'Creature — Giant', o:'', mc:'{3}{G}', cmc:4, pw:4, tg:4, img:null}); ev('S.bf.push(window.__r); commit()');
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.gy.includes(window.__r)') && ev('BOT.bf.filter(c => c.tap).length') === 5, `Burst Lightning gekickt: Riese 4/4 stirbt, alle 5 Länder getappt (${ev('BOT.bf.filter(c => c.tap).length')})`); }
  // Bloodchief's Thirst: ungekickt nur Manawert 2 oder weniger
  reset(); { lands(1); ev('BOT.bf.forEach(c => { c.type = "Basic Land — Swamp"; })'); w.__bt = ev('newCard')({...OD["Bloodchief's Thirst"], img:null}); ev('BOT.hand.push(window.__bt)');
    w.__r = ev('newCard')({n:'Riese', type:'Creature — Giant', o:'', mc:'{3}{G}', cmc:4, pw:4, tg:4, img:null}); ev('S.bf.push(window.__r); commit()');
    const r = ev('withBot("bot", () => removalOf(window.__bt))'); check(r && r.mvMax === 2, `Bloodchief's Thirst ungekickt: nur Manawert ≤ 2 (${JSON.stringify(r)})`);
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.bf.includes(window.__r)') && ev('BOT.hand.includes(window.__bt)'), 'Bloodchief\'s Thirst: Riese mit Manawert 4 bleibt ohne Kicker verschont');
    lands(3); ev('BOT.bf.forEach(c => { c.type = "Basic Land — Swamp"; })');
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.gy.includes(window.__r)'), 'Bloodchief\'s Thirst gekickt: Riese zerstört'); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
