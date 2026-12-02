// KI verbessern (02.12.2026): tödlicher Brand geht ins Gesicht (nicht auf meine Kreaturen), nur so viel, wie das Mana zusammen erlaubt, auch nach dem Kampf;
// Brand nur auf Spieler und Lebensverlust-Zauber wirkt die KI mit Restmana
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
  const reset = (life) => { ev(`BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.life = 20; S.bf = []; S.hand = []; S.life = ${life}; S.lifeLock = null; S.fogMeKey = null; botChanged(); commit()`); };
  const land = n => { w.__l = ev('newCard')({n, type:'Basic Land — Mountain', o:'', img:null}); ev('BOT.bf.push(window.__l)'); };
  const lands = k => { for(let i = 0; i < k; i++) land('Berg' + i); };
  const hand = (n, o, cmc) => { w.__h = ev('newCard')({n, type:'Instant', o, mc:'{' + (cmc - 1 || '') + '}{R}'.replace('{}', ''), cmc, img:null}); ev('BOT.hand.push(window.__h); botChanged()'); return w.__h; };
  const bear = () => { w.__b = ev('newCard')({n:'Bär', type:'Creature — Bear', o:'', pw:2, tg:2, img:null}); ev('S.bf.push(window.__b); commit()'); };

  // 1: 3 Leben, Blitz «any target», mein Bär im Spiel → Blitz ins Gesicht, Bär lebt
  reset(3); lands(1); bear(); hand('Blitz', 'Blitz deals 3 damage to any target.', 1);
  ev('withBot("bot", () => heurPrecombat())');
  check(ev('S.life') === 0 && ev('S.bf.some(c => c.n === "Bär")'), `tödlich: Blitz ins Gesicht, Bär lebt (Leben ${ev('S.life')}, ${ev('S.bf.map(c => c.n).join()')})`);
  // 2: 5 Leben, zwei Blitze à 3 und genug Mana → beide ins Gesicht
  reset(5); lands(2); bear(); hand('Blitz1', 'Blitz1 deals 3 damage to any target.', 1); hand('Blitz2', 'Blitz2 deals 3 damage to any target.', 1);
  ev('withBot("bot", () => heurPrecombat())');
  check(ev('S.life') === -1 && ev('S.bf.some(c => c.n === "Bär")'), `tödlich mit zwei Blitzen (Leben ${ev('S.life')})`);
  // 3: 5 Leben, zwei Blitze, aber nur ein Berg → nicht tödlich, kein Brand ins Gesicht
  reset(5); lands(1); hand('Blitz1', 'Blitz1 deals 3 damage to any target.', 1); hand('Blitz2', 'Blitz2 deals 3 damage to any target.', 1);
  ev('withBot("bot", () => heurPrecombat())');
  check(ev('S.life') === 5 && ev('BOT.hand.length') === 2, `nur ein Berg: kein tödlicher Brand (Leben ${ev('S.life')}, Hand ${ev('BOT.hand.length')})`);
  // 4: nach dem Kampf (heurMain2) ebenfalls tödlich
  reset(2); lands(1); bear(); hand('Schock', 'Schock deals 2 damage to any target.', 1);
  ev('withBot("bot", () => heurMain2())');
  check(ev('S.life') === 0 && ev('S.bf.some(c => c.n === "Bär")'), `heurMain2: Schock ins Gesicht (Leben ${ev('S.life')})`);
  // 5: Schaden an mich verhindert (Ultimate Magic: Holy) → nicht tödlich, kein Brand ins Gesicht
  reset(2); lands(1); hand('Schock', 'Schock deals 2 damage to any target.', 1); ev('S.fogMeKey = turnKey()');
  ev('withBot("bot", () => heurPrecombat())');
  check(ev('S.life') === 2 && ev('BOT.hand.length') === 1, `Schaden verhindert: nicht tödlich (Leben ${ev('S.life')})`);
  // 6: «deals 3 damage to target creature» zählt nicht als Brand ins Gesicht
  reset(3); lands(1); bear(); hand('Hieb', 'Hieb deals 3 damage to target creature.', 1);
  ev('withBot("bot", () => heurPrecombat())');
  check(ev('S.life') === 3, `nur Kreaturen: kein Gesichtsschaden (Leben ${ev('S.life')})`);

  const sorc = (n, o, cmc) => { w.__h = ev('newCard')({n, type:'Sorcery', o, mc:'{R}', cmc, img:null}); ev('BOT.hand.push(window.__h); botChanged()'); return w.__h; };
  // 7: Lava Spike (nur Spieler) mit Restmana nach dem Kampf
  reset(20); lands(1); sorc('Lavaspitze', 'Lavaspitze deals 3 damage to target player or planeswalker.', 1);
  ev('withBot("bot", () => heurMain2())'); check(ev('S.life') === 17 && ev('BOT.gy.some(c => c.n === "Lavaspitze")'), `Lavaspitze mit Restmana: 3 Schaden (Leben ${ev('S.life')})`);
  // 8: Lebensverlust mit Lebensgewinn
  reset(20); lands(1); sorc('Aderlass', 'Each opponent loses 2 life and you gain 2 life.', 1);
  ev('withBot("bot", () => heurMain2())'); check(ev('S.life') === 18 && ev('BOT.life') === 22, `Aderlass: du 18, KI 22 (${ev('S.life')}, ${ev('BOT.life')})`);
  // 9: tödlich mit Lebensverlust, auch wenn Schaden verhindert wäre
  reset(2); lands(1); sorc('Aderlass', 'Target opponent loses 2 life.', 1); ev('S.fogMeKey = turnKey()');
  ev('withBot("bot", () => heurPrecombat())'); check(ev('S.life') === 0, `Lebensverlust tödlich trotz Schadensverhinderung (Leben ${ev('S.life')})`);
  // 10: Spontan-Brand nur auf Spieler am Zugende, aber nicht unter die Reserve
  reset(20); lands(1); hand('Funke', 'Funke deals 2 damage to target player or planeswalker.', 1);
  ev('withBot("bot", () => heurMain2())'); check(ev('S.life') === 18, `Spontan-Brand mit Restmana (Leben ${ev('S.life')})`);

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
