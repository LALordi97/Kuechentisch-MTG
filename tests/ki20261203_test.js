// KI verbessern (03.12.2026): Zurückgehaltenes Mana am Ende meines Zuges nutzen – Spontanzauber-Removal, Kreaturen mit Flash, Kartenziehen (botEotPlays)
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
  const lands = (k, tap = false) => { for(let i = 0; i < k; i++){ w.__l = ev('newCard')({n:'Insel' + i, type:'Basic Land — Island', o:'', img:null, tap}); ev('BOT.bf.push(window.__l)'); } };
  const hand = (n, type, o, mc, cmc, x = {}) => { w.__h = ev('newCard')({n, type, o, mc, cmc, img:null, ...x}); ev('BOT.hand.push(window.__h); botChanged()'); return w.__h; };
  const mine = (n, pw, tg) => { w.__b = ev('newCard')({n, type:'Creature — Beast', o:'', pw, tg, cmc:4, img:null}); ev('S.bf.push(window.__b); commit()'); };
  const eot = () => ev('withBot("bot", () => botEotPlays())');

  // 1: Spontanzauber-Removal gegen meine 4/4, zwei Inseln frei
  reset(); lands(2); mine('Riese', 4, 4); hand('Mord', 'Instant', 'Destroy target creature.', '{1}{U}', 2);
  const n1 = eot();
  check(n1 === 1 && !ev('S.bf.some(c => c.n === "Riese")') && ev('BOT.gy.some(c => c.n === "Mord")') && ev('BOT.bf.filter(c => c.tap).length') === 2, `Removal am Ende meines Zuges: Riese zerstört (${n1}, ${ev('S.bf.map(c => c.n).join()')})`);
  // 2: Kreatur mit Flash
  reset(); lands(3); hand('Blitzwolf', 'Creature — Wolf', 'Flash\nTrample', '{2}{U}', 3, {pw:3, tg:3});
  eot(); check(ev('BOT.bf.some(c => c.n === "Blitzwolf")') && !ev('BOT.hand.length'), 'Flash-Kreatur am Ende meines Zuges gespielt');
  // 3: Kartenziehen (Spontanzauber)
  reset(); lands(2); hand('Einsicht', 'Instant', 'Draw two cards.', '{1}{U}', 2);
  eot(); check(ev('BOT.hand.length') === 2 && ev('BOT.gy.some(c => c.n === "Einsicht")'), `Kartenziehen am Ende meines Zuges (Hand ${ev('BOT.hand.length')})`);
  // 4: Länder getappt → nichts
  reset(); lands(2); ev('BOT.bf.forEach(c => c.tap = true)'); mine('Riese', 4, 4); hand('Mord', 'Instant', 'Destroy target creature.', '{1}{U}', 2);
  const n4 = eot(); check(n4 === 0 && ev('S.bf.some(c => c.n === "Riese")') && ev('BOT.hand.length') === 1, 'ohne freies Mana: nichts');
  // 5: Hexerei und Konter bleiben auf der Hand
  reset(); lands(4); mine('Riese', 4, 4); hand('Hexmord', 'Sorcery', 'Destroy target creature.', '{1}{U}', 2); hand('Nein', 'Instant', 'Counter target spell.', '{U}{U}', 2);
  const n5 = eot(); check(n5 === 0 && ev('BOT.hand.length') === 2 && ev('S.bf.some(c => c.n === "Riese")'), 'Hexerei und Konterzauber werden nicht am Zugende gewirkt');
  // 6: schwaches Ziel (1/1-Token) → Removal bleibt
  reset(); lands(2); w.__b = ev('newCard')({n:'Spross', type:'Token Creature — Saproling', o:'', pw:1, tg:1, tok:true, img:null}); ev('S.bf.push(window.__b); commit()'); hand('Mord', 'Instant', 'Destroy target creature.', '{1}{U}', 2);
  const n6 = eot(); check(n6 === 0 && ev('S.bf.some(c => c.n === "Spross")'), 'kein Removal auf einen 1/1-Token');
  // 7: botTurn ruft es vor dem Enttappen auf → Länder danach wieder ungetappt
  reset(); lands(2); mine('Riese', 4, 4); hand('Mord', 'Instant', 'Destroy target creature.', '{1}{U}', 2); ev('BOT.library = Array(10).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""}))');
  ev('TURN = {active:"bot", n:5, starter:me.id, phase:2}'); await ev('botRun("bot", botTurn)'); await wait(300);
  check(!ev('S.bf.some(c => c.n === "Riese")') && ev('BOT.bf.filter(c => /Insel/.test(c.n) && !c.tap).length') >= 1, 'botTurn: Removal vor dem Enttappen, Länder danach frei');

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
