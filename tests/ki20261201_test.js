// KI verbessern (01.12.2026): die KI wandelt tote Karten um (Cycling)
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

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
