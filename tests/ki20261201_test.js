// KI verbessern (01.12.2026): die KI wandelt tote Karten um (Cycling, Landcycling); ihre Länder kommen getappt ins Spiel, wenn sie müssen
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
  const land = n => { w.__l = ev('newCard')({n, type:'Basic Land — Island', o:'', img:null}); ev('BOT.bf.push(window.__l)'); };
  const hand = (n, type, o, mc, cmc) => { w.__h = ev('newCard')({n, type, o, mc, cmc, img:null}); ev('BOT.hand.push(window.__h); botChanged()'); return w.__h; };
  const lands = k => { for(let i = 0; i < k; i++) land('Insel' + i); };

  // 1: Zyklus-Land bei 5 Ländern im Spiel → umgewandelt, eine Karte gezogen
  reset(); { lands(5); hand('Zyklus-Insel', 'Land — Island', '({T}: Add {U}.)\nThis land enters tapped.\nCycling {2} ({2}, Discard this card: Draw a card.)', '', 0); const h0 = ev('BOT.hand.length');
    ev('withBot("bot", () => botCycle(0))'); check(ev('BOT.gy.some(c => c.n === "Zyklus-Insel")') && ev('BOT.hand.length') === h0, `Land mit 5 Ländern im Spiel: umgewandelt, Hand gleich gross (${ev('BOT.gy.map(c => c.n).join()')})`);
    check(ev('BOT.bf.filter(c => c.tap).length') === 2, `zahlt {2} (${ev('BOT.bf.filter(c => c.tap).length')} getappt)`); }
  // 2: Zyklus-Land bei 3 Ländern → behalten
  reset(); { lands(3); hand('Zyklus-Insel', 'Land — Island', 'Cycling {2}', '', 0);
    ev('withBot("bot", () => botCycle(0))'); check(!ev('BOT.gy.length'), 'Land mit 3 Ländern im Spiel: behalten'); }
  // 3: teurer Zauber (7) mit 3 Ländern → umgewandelt; günstiger (4) → behalten
  reset(); { lands(3); hand('Riesenwurm', 'Creature — Wurm', 'Cycling {2}', '{5}{U}{U}', 7); hand('Mittel', 'Creature — Bear', 'Cycling {2}', '{3}{U}', 4);
    ev('withBot("bot", () => botCycle(0))'); check(ev('BOT.gy.map(c => c.n).join()') === 'Riesenwurm', `nur der Riesenwurm wird umgewandelt (${ev('BOT.gy.map(c => c.n).join()')})`); }
  // 4: Mana-Reserve wird beachtet
  reset(); { lands(5); hand('Zyklus-Insel', 'Land — Island', 'Cycling {2}', '', 0);
    ev('withBot("bot", () => botCycle(4))'); check(!ev('BOT.gy.length'), 'Reserve 4 bei 5 Ländern: kein Umwandeln für {2}'); }
  // 5: heurMain2 wandelt am Ende um
  reset(); { lands(6); hand('Zyklus-Insel', 'Land — Island', 'Cycling {2}', '', 0);
    ev('withBot("bot", () => heurMain2())'); check(ev('BOT.gy.some(c => c.n === "Zyklus-Insel")'), 'heurMain2: totes Land wird umgewandelt'); }

  // 6: Landcycling mit 2 Ländern und keinem Land auf der Hand → Sumpf gesucht
  reset(); { lands(2); hand('Zyklus-Kreatur', 'Creature — Horror', 'Swampcycling {2}', '{6}{B}{B}', 8); ev('BOT.library = [newCard({n:"Insel", type:"Basic Land — Island", o:""}), newCard({n:"Sumpf", type:"Basic Land — Swamp", o:""})]; botChanged()');
    ev('withBot("bot", () => botCycle(0))'); check(ev('BOT.hand.map(c => c.n).join()') === 'Sumpf' && ev('BOT.gy.some(c => c.n === "Zyklus-Kreatur")'), `Swampcycling: Sumpf auf der Hand (${ev('BOT.hand.map(c => c.n).join()')})`); }
  // 7: mit Land auf der Hand kein Landcycling
  reset(); { lands(2); hand('Zyklus-Kreatur', 'Creature — Horror', 'Swampcycling {2}', '{6}{B}{B}', 8); hand('Wald', 'Basic Land — Forest', '', '', 0); ev('BOT.library = [newCard({n:"Sumpf", type:"Basic Land — Swamp", o:""})]; botChanged()');
    ev('withBot("bot", () => botCycle(0))'); check(!ev('BOT.gy.length'), 'Land auf der Hand: kein Landcycling'); }

  // 8: Länder der KI kommen getappt ins Spiel, wenn sie es müssen
  const landH = (n, o) => hand(n, 'Land', o, '', 0);
  reset(); { lands(2); landH('Tempel', 'This land enters tapped.\nWhen this land enters, scry 1.\n{T}: Add {U} or {B}.'); ev('BOT.landPlayed = false');
    ev('withBot("bot", () => botPlayLand())'); check(ev('BOT.bf.find(c => c.n === "Tempel").tap') === true, 'Tempel kommt bei der KI getappt ins Spiel'); }
  reset(); { lands(4); landH('Schnell', 'This land enters tapped unless you control two or fewer other lands.\n{T}: Add {U} or {B}.'); ev('BOT.landPlayed = false');
    ev('withBot("bot", () => botPlayLand())'); check(ev('BOT.bf.find(c => c.n === "Schnell").tap') === true, 'Fastland mit 4 anderen Ländern: getappt'); }
  reset(); { lands(1); landH('Schnell', 'This land enters tapped unless you control two or fewer other lands.\n{T}: Add {U} or {B}.'); ev('BOT.landPlayed = false');
    ev('withBot("bot", () => botPlayLand())'); check(!ev('BOT.bf.find(c => c.n === "Schnell").tap'), 'Fastland mit 1 anderem Land: ungetappt'); }
  // 9: Shockland: zahlt 2 Leben nur, wenn ein Zauber genau auf die nächste Manastufe passt
  reset(); { lands(2); landH('Schock', 'As this land enters, you may pay 2 life. If you don\'t, it enters tapped.\n{T}: Add {U} or {B}.'); hand('Drei', 'Creature — Bear', '', '{2}{U}', 3); ev('BOT.landPlayed = false');
    ev('withBot("bot", () => botPlayLand())'); check(!ev('BOT.bf.find(c => c.n === "Schock").tap') && ev('BOT.life') === 18, `Shockland mit Drei-Mana-Zauber: 2 Leben, ungetappt (${ev('BOT.life')})`); }
  reset(); { lands(2); landH('Schock', 'As this land enters, you may pay 2 life. If you don\'t, it enters tapped.\n{T}: Add {U} or {B}.'); ev('BOT.landPlayed = false');
    ev('withBot("bot", () => botPlayLand())'); check(ev('BOT.bf.find(c => c.n === "Schock").tap') === true && ev('BOT.life') === 20, 'Shockland ohne passenden Zauber: getappt, kein Leben'); }
  // 10: getapptes und ungetapptes Land: mit passendem Zauber das ungetappte, sonst das getappte
  reset(); { lands(2); landH('Tempel', 'This land enters tapped.\n{T}: Add {U}.'); landH('Insel', '{T}: Add {U}.'); hand('Drei', 'Creature — Bear', '', '{2}{U}', 3); ev('BOT.landPlayed = false');
    ev('withBot("bot", () => botPlayLand())'); check(ev('BOT.bf.some(c => c.n === "Insel")'), 'mit Drei-Mana-Zauber: Insel (ungetappt) zuerst'); }
  reset(); { lands(2); landH('Tempel', 'This land enters tapped.\n{T}: Add {U}.'); landH('Insel', '{T}: Add {U}.'); ev('BOT.landPlayed = false');
    ev('withBot("bot", () => botPlayLand())'); check(ev('BOT.bf.some(c => c.n === "Tempel")'), 'ohne passenden Zauber: Tempel (getappt) zuerst'); }

  // 11: Kreaturen der KI, die getappt oder mit Marken ins Spiel kommen
  reset(); { lands(5); const a = hand('Schläfer', 'Creature — Bear', 'This creature enters tapped.', '{1}{U}', 2); const b = hand('Wachser', 'Creature — Hydra', 'This creature enters with two +1/+1 counters on it.', '{2}{U}', 3); b.pw = 0; b.tg = 0; a.pw = 3; a.tg = 3;
    ev('withBot("bot", () => { castFromHand(BOT.hand.find(c => c.n === "Schläfer"), castPlan(BOT.hand.find(c => c.n === "Schläfer"))); castFromHand(BOT.hand.find(c => c.n === "Wachser"), castPlan(BOT.hand.find(c => c.n === "Wachser"))); })');
    const pa = ev('BOT.bf.find(c => c.n === "Schläfer")'), pb = ev('BOT.bf.find(c => c.n === "Wachser")');
    check(pa && pa.tap === true, 'Schläfer kommt bei der KI getappt'); check(pb && ev('power')(pb) === 2 && ev('tough')(pb) === 2, `Wachser hat zwei Marken (${pb && ev('power')(pb)}/${pb && ev('tough')(pb)})`); }

  // 12: Eintritts-Auslöser der KI (ziehen, Token, Leben, Verlust)
  reset(); { lands(6); const a = hand('Seher', 'Creature — Human', 'When this creature enters, draw a card.', '{1}{U}', 2); const b = hand('Hirte', 'Creature — Human', 'When this creature enters, create two 1/1 white Soldier creature tokens.', '{3}', 3);
    ev('BOT.library = Array(5).fill(0).map(() => newCard({n:"KI-Karte", type:"Sorcery", o:""})); botChanged()'); const h0 = ev('BOT.hand.length');
    ev('withBot("bot", () => { botCastHeur(BOT.hand.find(c => c.n === "Seher")); botCastHeur(BOT.hand.find(c => c.n === "Hirte")); })');
    check(ev('BOT.hand.length') === h0 - 2 + 1, `Seher: KI zieht eine Karte (${ev('BOT.hand.length')})`);
    check(ev('BOT.bf.filter(c => /Soldier/.test(c.type || c.n)).length') === 2, `Hirte: zwei Soldaten (${ev('BOT.bf.map(c => c.n).join()')})`); }
  reset(); { lands(4); hand('Priester', 'Creature — Human', 'When this creature enters, you gain 3 life.', '{2}', 2); hand('Blutsauger', 'Creature — Vampire', 'When this creature enters, each opponent loses 2 life.', '{2}', 2);
    ev('withBot("bot", () => { botCastHeur(BOT.hand.find(c => c.n === "Priester")); botCastHeur(BOT.hand.find(c => c.n === "Blutsauger")); })');
    check(ev('BOT.life') === 23 && ev('S.life') === 18, `Priester +3 Leben für die KI, Blutsauger -2 für mich (${ev('BOT.life')}, ${ev('S.life')})`); }
  reset(); { lands(4); hand('Vielleicht', 'Creature — Human', 'When this creature enters, if you control a Wizard, draw a card.', '{1}{U}', 2); const h0 = ev('BOT.hand.length');
    ev('withBot("bot", () => botCastHeur(BOT.hand.find(c => c.n === "Vielleicht")))'); check(ev('BOT.hand.length') === h0 - 1, 'Bedingte Auslöser («if …») lässt die KI weg'); }

  // 13: Eintritts-Removal der KI mit Schaden und Zurückschicken
  const myCr = (n, pw, tg) => { w.__m = ev('newCard')({n, type:'Creature — Test', o:'', pw, tg, img:null}); ev('S.bf.push(window.__m); commit()'); return w.__m; };
  reset(); { lands(4); myCr('Mein Bär', 2, 2); hand('Funkenwerfer', 'Creature — Goblin', 'When this creature enters, it deals 2 damage to any target.', '{2}', 2);
    ev('withBot("bot", () => botCastHeur(BOT.hand.find(c => c.n === "Funkenwerfer")))'); check(ev('S.gy.some(c => c.n === "Mein Bär")'), `Funkenwerfer: 2 Schaden töten meinen Bären (${ev('S.bf.map(c => c.n).join()')})`); }
  reset(); { lands(4); myCr('Mein Riese', 5, 5); hand('Wellenreiter', 'Creature — Merfolk', "When this creature enters, return target creature an opponent controls to its owner's hand.", '{3}', 3);
    ev('withBot("bot", () => botCastHeur(BOT.hand.find(c => c.n === "Wellenreiter")))'); check(ev('S.hand.some(c => c.n === "Mein Riese")'), 'Wellenreiter: mein Riese geht auf die Hand'); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
