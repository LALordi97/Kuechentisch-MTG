// KI verbessern (29.11.2026): im klaren Vorteil nimmt die KI Abtausche im Angriff an; KI-Planeswalker nutzen ihre Loyalitätsfähigkeiten; KI-Auren und -Ausrüstung; einfache aktivierte Fähigkeiten der KI; Pacifism u. ä. auf beiden Seiten; «doesn't untap»-Auren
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
  const cr = (n, pw, tg, o = '') => { w.__c = ev('newCard')({n, type:'Creature — Test', o, pw, tg, img:null}); w.__c.sick = false; ev('BOT.bf.push(window.__c)'); return w.__c; };
  const mine = (n, o, pw, tg) => { w.__m = ev('newCard')({n, type:'Creature — Test', o, pw, tg, img:null}); ev('S.bf.push(window.__m); commit()'); return w.__m; };
  const reset = () => { ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.life = 20; S.bf = []; S.life = 20; botChanged(); commit()'); };
  const atk = () => ev('withBot("bot", () => botChooseAttackers().map(c => c.n))');

  // 1: KI 4× 2/2 gegen meinen 2/2, gleiche Leben → greift an (Abtausch ok)
  reset(); { cr('A', 2, 2); cr('B', 2, 2); cr('C', 2, 2); cr('D', 2, 2); mine('X', '', 2, 2);
    const r = atk(); check(r.length >= 3, `im Vorteil: Abtausch angenommen (${r.join(', ')})`); }
  // 2: KI 2× 2/2 gegen meine 2× 2/2 → bleibt zu Hause
  reset(); { cr('A', 2, 2); cr('B', 2, 2); mine('X', '', 2, 2); mine('Y', '', 2, 2);
    const r = atk(); check(r.length === 0, `kein Vorteil: kein Abtausch (${r.join(', ')})`); }
  // 3: im Vorteil, aber mein Blocker tötet ohne zu sterben → kein Angriff mit dem Kleinen
  reset(); { cr('A', 2, 2); cr('B', 2, 2); cr('C', 2, 2); cr('D', 2, 2); mine('Mauer', '', 3, 4);
    const r = atk(); check(r.length === 0, `schlechter Block möglich: bleibt zu Hause (${r.join(', ')})`); }
  // 4: im Vorteil bei der Anzahl, aber weniger Leben → kein Abtausch
  reset(); { cr('A', 2, 2); cr('B', 2, 2); cr('C', 2, 2); cr('D', 2, 2); mine('X', '', 2, 2); ev('BOT.life = 10; S.life = 20');
    const r = atk(); check(r.length === 0, `weniger Leben: kein Abtausch (${r.join(', ')})`); }

  // Planeswalker der KI (eingebaute Regeln)
  const pw = (o, loy, x = {}) => { w.__p = ev('newCard')({n:'Funkenmagierin', type:'Legendary Planeswalker — Chandra', o, loy, img:null, ...x}); ev('BOT.bf.push(window.__p); botChanged()'); return w.__p; };
  const CH = '+1: Funkenmagierin deals 2 damage to each opponent.\n−3: Funkenmagierin deals 4 damage to target creature.';
  // 5: Bedrohung im Spiel → −3 auf meinen 4/4
  reset(); { const p = pw(CH, 4); p.c = 4; const m = mine('Riese', '', 4, 4); ev('withBot("bot", () => botPlaneswalkers())');
    check(ev('S.gy.some(c => c.n === "Riese")') && p.c === 1 && ev('S.life') === 20, `Planeswalker: −3 tötet meinen Riesen (Loyalität ${p.c})`); }
  // 6: keine Kreatur → +1, 2 Schaden an mich
  reset(); { const p = pw(CH, 4); p.c = 4; ev('withBot("bot", () => botPlaneswalkers())');
    check(ev('S.life') === 18 && p.c === 5, `Planeswalker: +1 trifft mich (Leben ${ev('S.life')}, Loyalität ${p.c})`);
    ev('withBot("bot", () => botPlaneswalkers())'); check(ev('S.life') === 18 && p.c === 5, 'Planeswalker: nur einmal pro Zug'); }
  // 7: tödlicher Schaden geht vor Removal
  reset(); { const p = pw(CH, 4); p.c = 4; mine('Riese', '', 4, 4); ev('S.life = 2'); ev('withBot("bot", () => botPlaneswalkers())');
    check(ev('S.life') <= 0 && ev('S.bf.some(c => c.n === "Riese")'), `Planeswalker: +1 ist tödlich (Leben ${ev('S.life')})`); }
  // 8: Loyalität beim Ausspielen, Karten ziehen, Token
  reset(); { w.__p = ev('newCard')({n:'Gedankenleser', type:'Legendary Planeswalker — Jace', o:'+1: Draw a card.\n−2: Create two 1/1 blue Bird creature tokens with flying.', loy:3, img:null, mc:'', cmc:0}); ev('BOT.hand.push(window.__p); botChanged()');
    ev('withBot("bot", () => botCastHeur(BOT.hand.find(c => c.n === "Gedankenleser")))'); const p = ev('BOT.bf.find(c => c.n === "Gedankenleser")');
    check(p && p.c === 3, `Planeswalker: kommt mit 3 Loyalität (${p && p.c})`); const h0 = ev('BOT.hand.length');
    ev('withBot("bot", () => botPlaneswalkers())'); check(ev('BOT.hand.length') === h0 + 1 && p.c === 4, `Planeswalker: +1 zieht eine Karte (${p.c})`); }

  // Auren und Ausrüstung der KI
  const bcard = (n, type, o, x = {}) => { w.__b = ev('newCard')({n, type, o, img:null, ...x}); return w.__b; };
  // 9: Ausrüstung: KI rüstet die stärkste Kreatur aus, Bonus zählt
  reset(); { const a = cr('Klein', 1, 1), b = cr('Gross', 3, 3); bcard('Schwert', 'Artifact — Equipment', 'Equipped creature gets +2/+2.\nEquip {1}'); ev('BOT.bf.push(window.__b); for(let i = 0; i < 2; i++) BOT.bf.push(newCard({n:"Insel", type:"Basic Land — Island", o:"{T}: Add {U}."})); botChanged()');
    ev('withBot("bot", () => botEquip())'); const sw = ev('BOT.bf.find(c => c.n === "Schwert")');
    check(sw.eq === b.u && ev('power')(b) === 5 && ev('tough')(b) === 5 && ev('BOT.bf.filter(c => c.n === "Insel" && c.tap).length') === 1, `Ausrüstung: Gross 5/5, ein Land getappt (${ev('power')(b)}/${ev('tough')(b)})`);
    ev('withBot("bot", () => botToZone(BOT.bf.find(c => c.n === "Gross"), "gy"))'); check(!sw.eq && ev('BOT.bf.some(c => c.n === "Schwert")'), 'Ausrüstung: Kreatur stirbt – Ausrüstung bleibt, gelöst'); }
  // 10: Aura mit Bonus auf eigene Kreatur, mit Schlüsselwort
  reset(); { const b = cr('Bär', 2, 2); bcard('Flügel', 'Enchantment — Aura', 'Enchant creature\nEnchanted creature gets +1/+1 and has flying.', {mc:'', cmc:0}); ev('BOT.hand.push(window.__b); botChanged()');
    ev('withBot("bot", () => botCastHeur(BOT.hand.find(c => c.n === "Flügel")))'); const au = ev('BOT.bf.find(c => c.n === "Flügel")');
    check(au && au.eq === b.u && ev('power')(b) === 3 && ev('kwHas')(b, 'flying'), `Aura: Bär 3/3 fliegt (${ev('power')(b)})`);
    ev('withBot("bot", () => botToZone(BOT.bf.find(c => c.n === "Bär"), "gy"))'); check(ev('BOT.gy.some(c => c.n === "Flügel")'), 'Aura: Kreatur stirbt – Aura in den Friedhof'); }
  // 11: Aura mit Malus auf meine Kreatur
  reset(); { const m = mine('Mein Riese', '', 5, 5); bcard('Fluch', 'Enchantment — Aura', 'Enchant creature\nEnchanted creature gets -3/-3.', {mc:'', cmc:0}); ev('BOT.hand.push(window.__b); botChanged()');
    ev('withBot("bot", () => botCastHeur(BOT.hand.find(c => c.n === "Fluch")))'); check(ev('power')(m) === 2 && ev('tough')(m) === 2, `Aura: mein Riese 2/2 (${ev('power')(m)}/${ev('tough')(m)})`);
    ev('moveCard')(m.u, 'gy'); await wait(50); check(ev('BOT.gy.some(c => c.n === "Fluch")'), 'Aura: mein Riese weg – KI-Aura in den Friedhof'); }

  // Aktivierte Fähigkeiten der KI
  const lands = n => ev(`for(let i = 0; i < ${n}; i++) BOT.bf.push(newCard({n:"Insel", type:"Basic Land — Island", o:"{T}: Add {U}."})); botChanged()`);
  // 12: {2}, {T}: Draw a card – einmal pro Zug
  reset(); { bcard('Buch', 'Artifact', '{2}, {T}: Draw a card.'); ev('BOT.bf.push(window.__b); botChanged()'); lands(4); const h0 = ev('BOT.hand.length');
    ev('withBot("bot", () => botActivate(0))'); check(ev('BOT.hand.length') === h0 + 1 && ev('BOT.bf.find(c => c.n === "Buch").tap') && ev('BOT.bf.filter(c => c.n === "Insel" && c.tap).length') === 2, `Aktivieren: Buch zieht, 2 Länder getappt (${ev('BOT.hand.length') - h0})`);
    ev('withBot("bot", () => botActivate(0))'); check(ev('BOT.hand.length') === h0 + 1, 'Aktivieren: nur einmal pro Zug'); }
  // 13: Pinger tötet meinen 1/1, sonst ins Gesicht; krank: nicht
  reset(); { const pg = cr('Pinger', 1, 1, '{T}: This creature deals 1 damage to any target.'); mine('Eichhörnchen', '', 1, 1); ev('withBot("bot", () => botActivate(0))');
    check(ev('S.gy.some(c => c.n === "Eichhörnchen")') && pg.tap, 'Aktivieren: Pinger tötet mein Eichhörnchen'); }
  reset(); { const pg = cr('Pinger', 1, 1, '{T}: This creature deals 1 damage to any target.'); ev('withBot("bot", () => botActivate(0))'); check(ev('S.life') === 19, `Aktivieren: Pinger trifft mich (${ev('S.life')})`); }
  reset(); { const pg = cr('Pinger', 1, 1, '{T}: This creature deals 1 damage to any target.'); pg.sick = true; ev('withBot("bot", () => botActivate(0))'); check(ev('S.life') === 20 && !pg.tap, 'Aktivieren: kranker Pinger wartet'); }
  // 14: Mana für Gegenzauber zurückhalten
  reset(); { bcard('Buch', 'Artifact', '{2}, {T}: Draw a card.'); ev('BOT.bf.push(window.__b); botChanged()'); lands(2); const h0 = ev('BOT.hand.length');
    ev('withBot("bot", () => botActivate(2))'); check(ev('BOT.hand.length') === h0, 'Aktivieren: Reserve bleibt'); }

  // Pacifism: KI-Kreatur mit meiner Aura greift nicht an und blockt nicht; meine Kreatur mit KI-Aura ebenso
  reset(); { const a = cr('Gebannt', 4, 4), b = cr('Frei', 2, 2); w.__pa = ev('newCard')({n:'Pacifism', type:'Enchantment — Aura', o:"Enchant creature\nEnchanted creature can't attack or block.", img:null}); w.__pa.eq = a.u; ev('S.bf.push(window.__pa); commit()');
    const r = atk(); check(!r.includes('Gebannt') && r.includes('Frei'), `Pacifism: KI greift nur mit Frei an (${r.join(', ')})`);
    const m = mine('Angreifer', '', 3, 3); check(!ev('canBlock')(a, m) && ev('canBlock')(b, m), 'Pacifism: gebannte KI-Kreatur blockt nicht'); }
  reset(); { const m = mine('Mein Held', '', 3, 3); const k = cr('KI-Angreifer', 2, 2); bcard('Arrest', 'Enchantment — Aura', "Enchant creature\nEnchanted creature can't attack or block, and its activated abilities can't be activated.", {mc:'', cmc:0}); ev('BOT.hand.push(window.__b); botChanged()');
    ev('withBot("bot", () => botCastHeur(BOT.hand.find(c => c.n === "Arrest")))'); check(ev('auraNoAttack')(m) && !ev('canBlock')(m, k), 'Arrest der KI: mein Held greift nicht an und blockt nicht');
    mine('Zweiter', '', 2, 2); ev('openAttackDialog()'); await wait(50); const txt = w.document.querySelector('#modalBox').textContent; ev('closeModal()');
    check(txt.includes('Zweiter') && !txt.includes('Mein Held'), 'Arrest: Angriffsdialog zeigt Mein Held nicht'); }

  // «Enchanted creature doesn't untap during its controller's untap step»: KI-Kreatur mit meiner Aura bleibt getappt
  reset(); { const a = cr('Gefesselt', 3, 3), b = cr('Frei', 2, 2); a.tap = true; b.tap = true; w.__au = ev('newCard')({n:'Claustrophobia', type:'Enchantment — Aura', o:"Enchant creature\nWhen this Aura enters, tap enchanted creature.\nEnchanted creature doesn't untap during its controller's untap step.", img:null}); w.__au.eq = a.u; ev('S.bf.push(window.__au); commit()');
    check(ev('auraNoUntap')(a) && !ev('auraNoUntap')(b), 'Claustrophobia: nur Gefesselt betroffen');
    const m = mine('Mein Bär', '', 2, 2); m.tap = true; w.__au2 = ev('newCard')({n:'KI-Fessel', type:'Enchantment — Aura', o:"Enchant creature\nEnchanted creature doesn't untap during its controller's untap step.", img:null}); w.__au2.eq = m.u; ev('BOT.bf.push(window.__au2); botChanged()');
    check(ev('auraNoUntap')(m), 'KI-Aura auf meinem Bären erkannt');
    const other = mine('Mein Elf', '', 1, 1); other.tap = true; ev('TURN.active = me.id; onMyTurnStart()'); await wait(150);
    check(m.tap && !other.tap, `Enttappen: Mein Bär bleibt getappt, Elf enttappt (${m.tap}, ${other.tap})`); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
