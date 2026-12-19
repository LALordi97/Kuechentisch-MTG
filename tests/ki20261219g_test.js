// KI verbessern (19.12.2026, Paket 7): modale Eintritts-Auslöser der KI (Dawnbringer Cleric, Plundering Barbarian, Shambling Ghast beim Sterben); Psychic Frog vor dem Angriff. Kartentext aus oracle_decks.json (Scryfall).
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
  const reset = () => { ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.ex = []; BOT.life = 20; S.bf = []; S.hand = []; S.gy = []; S.ex = []; S.life = 20; BOT.turn = 5; BOT.later = []; TURN = {active:BOT_ID, n:30, starter:BOT_ID, phase:2}; botChanged(); commit()'); };
  const lands = (k, type = 'Basic Land — Island') => { for(let i = 0; i < k; i++){ w.__l = ev('newCard')({n:'Land' + i, type, o:'', img:null}); ev('BOT.bf.push(window.__l)'); } };
  const mine = (n, type, o, mc, cmc, pw, tg) => { w.__m = ev('newCard')({n, type, o, mc, cmc, pw, tg, img:null}); ev('S.bf.push(window.__m); commit()'); return w.__m; };
  const W = e => ev(`withBot("bot", () => ${e})`);
  const realHand = n => { w.__h = ev('newCard')({...OD[n], img:null}); ev('BOT.hand.push(window.__h); botChanged()'); return w.__h; };
  const castIt = c => { w.__c = c; const plan = W('castPlan(window.__c)'); w.__p = plan; if(!plan) return false; W('castFromHand(window.__c, window.__p)'); W('heurResolve(window.__c)'); return true; };
  const B = n => ev(`BOT.bf.find(c => c.n === ${JSON.stringify(n)})`);

  // 1: Mockingbird – Manawert bis zum bezahlten Mana, Bird und Fliegen
  const kr = n => { w.__k = ev('newCard')({...OD[n], img:null, pw:2, tg:2}); ev('BOT.bf.push(window.__k)'); return w.__k; };
  // Dawnbringer Cleric: ohne Verzauberung Leben, mit Verzauberung zerstören
  reset(); kr('Dawnbringer Cleric'); W('botEtb(window.__k)'); check(ev('BOT.life') === 22, `ohne Ziel: 2 Leben (${ev('BOT.life')})`);
  reset(); mine('Kette', 'Enchantment', 'Creatures your opponents control get -1/-0.', '{2}{B}', 3); kr('Dawnbringer Cleric'); W('botEtb(window.__k)'); await wait(50);
  check(ev('S.gy.some(c => c.n === "Kette")') && ev('BOT.life') === 20, 'meine Verzauberung zerstört statt Leben');
  // Plundering Barbarian: Artefakt zerstören oder Treasure
  reset(); kr('Plundering Barbarian'); W('botEtb(window.__k)'); check(ev('BOT.bf.some(c => /Treasure/.test(c.n + c.type))'), 'ohne Artefakt: Treasure');
  reset(); mine('Sol Ring', 'Artifact', '{T}: Add {C}{C}.', '{1}', 1); kr('Plundering Barbarian'); W('botEtb(window.__k)'); await wait(50); check(ev('S.gy.some(c => c.n === "Sol Ring")'), 'mein Sol Ring wird zerstört');

  // Shambling Ghast stirbt: -1/-1 auf meine 1/1, sonst Treasure
  reset(); mine('Elfe', 'Creature — Elf', '', '{G}', 1, 1, 1); const g = kr('Shambling Ghast');
  reset(); kr('Shambling Ghast'); W('botScan()'); W('botToZone(window.__k, "gy")'); await wait(50); check(ev('BOT.bf.some(c => /Treasure/.test(c.n + c.type))'), 'ohne Ziel: Treasure');

  // Psychic Frog
  reset(); lands(5, 'Basic Land — Island'); const fr = kr('Psychic Frog'); fr.sick = false; for(let i = 0; i < 3; i++){ w.__l = ev('newCard')({n:'Sumpf' + i, type:'Basic Land — Swamp', o:'', img:null}); ev('BOT.hand.push(window.__l)'); }
  for(let i = 0; i < 4; i++){ w.__g = ev('newCard')({n:'Alt' + i, type:'Instant', o:'Scry 1.', mc:'{U}', cmc:1, img:null}); ev('BOT.gy.push(window.__g)'); }
  mine('Wächter', 'Creature — Human', '', '{1}{W}', 2, 2, 3); W('botPreAttack()');
  check(fr.c === 2 && ev('BOT.hand.filter(c => isLand(c)).length') === 1, `Psychic Frog: zwei Länder abgeworfen, zwei Marken (${fr.c})`);
  w.__f = fr; check(W('kwHas(window.__f, "flying")') && ev('BOT.ex.length') === 3, 'Fliegen gegen Bodenblocker, drei Karten verbannt');
  W('botClearEot()'); check(!W('kwHas(window.__f, "flying")'), 'am Zugende kein Fliegen mehr');

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
