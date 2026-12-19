// KI verbessern (19.12.2026): Klone der KI (Mockingbird, Clever Impersonator, Phantasmal Image, Sakashima, Superior Spider-Man). Kartentext aus oracle_decks.json (Scryfall).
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
  reset(); lands(4); mine('Riese', 'Creature — Giant', '', '{5}{G}', 6, 6, 6); mine('Wolf', 'Creature — Wolf', '', '{2}{G}', 3, 3, 3);
  const mb = realHand('Mockingbird'); check(castIt(mb), 'Mockingbird wird gewirkt');
  check(mb.n === 'Wolf', `Mockingbird kopiert den Wolf (MW 3), nicht den Riesen (${mb.n})`);
  check(/\bBird\b/.test(mb.type) && W('kwHas(window.__c, "flying")'), 'Kopie ist ein Bird mit Fliegen');
  check(ev('power')(mb) === 3, 'Kopie ist 3/3');
  W('botToZone(window.__c, "hand")'); check(mb.n === 'Mockingbird' && !mb._orig, 'zurück auf der Hand wieder Mockingbird');

  // 2: Clever Impersonator kopiert die stärkste bleibende Karte
  reset(); lands(4); mine('Riese', 'Creature — Giant', '', '{5}{G}', 6, 6, 6); mine('Wolf', 'Creature — Wolf', '', '{2}{G}', 3, 3, 3);
  const ci = realHand('Clever Impersonator'); check(castIt(ci), 'Clever Impersonator wird gewirkt'); check(ci.n === 'Riese' && ev('power')(ci) === 6, `Clever Impersonator wird zum Riesen (${ci.n})`);

  // 3: Phantasmal Image erhält «sacrifice it»
  reset(); lands(2); mine('Wolf', 'Creature — Wolf', '', '{2}{G}', 3, 3, 3);
  const pi = realHand('Phantasmal Image'); check(castIt(pi), 'Phantasmal Image wird gewirkt');
  check(pi.n === 'Wolf' && /\bIllusion\b/.test(pi.type) && /becomes the target of a spell or ability, sacrifice it/.test(pi.o), 'Phantasmal Image: Wolf, Illusion, Opfer-Auslöser');

  // 4: Eintritts-Auslöser der Kopie
  reset(); lands(2); ev('BOT.library = Array(10).fill(0).map((_, i) => newCard({n:"Island" + i, type:"Basic Land — Island", o:"", img:null}))');
  mine('Elfe', 'Creature — Elf', 'When this creature enters, draw a card.', '{1}{G}', 2, 1, 1);
  const pi2 = realHand('Phantasmal Image'); castIt(pi2); await wait(150); check(ev('BOT.hand.length') === 1, 'Kopie der Elfe zieht beim Eintreten eine Karte');

  // 5: Sakashima behält den Namen, wird legendär
  reset(); lands(4); mine('Wolf', 'Creature — Wolf', '', '{2}{G}', 3, 3, 3);
  const sk = realHand('Sakashima the Impostor'); check(castIt(sk), 'Sakashima wird gewirkt');
  check(sk.n === 'Sakashima the Impostor' && /Legendary/.test(sk.type) && ev('power')(sk) === 3, `Sakashima: Name bleibt, legendär, 3/3 (${sk.n} ${sk.type})`);

  // 6: keine Kopie einer eigenen legendären Karte
  reset(); lands(4); w.__b = ev('newCard')({n:'Legende', type:'Legendary Creature — Human', o:'', mc:'{2}{W}', cmc:3, pw:5, tg:5, img:null}); ev('BOT.bf.push(window.__b)');
  const ci2 = realHand('Clever Impersonator'); castIt(ci2); check(ci2.n === 'Clever Impersonator', 'keine Kopie der eigenen Legende');

  // 7: Superior Spider-Man aus meinem Friedhof, Karte wird verbannt
  reset(); lands(2); lands(2, 'Basic Land — Swamp'); w.__g = ev('newCard')({n:'Riese', type:'Creature — Giant', o:'Trample', mc:'{5}{G}', cmc:6, pw:6, tg:6, img:null}); ev('S.gy.push(window.__g)');
  const sp = realHand('Superior Spider-Man'); check(castIt(sp), 'Superior Spider-Man wird gewirkt');
  check(sp.n === 'Superior Spider-Man' && ev('power')(sp) === 4 && /Trample/.test(sp.o), `Spider-Man kopiert den Riesen als 4/4 (${sp.n} ${ev('power')(sp)})`);
  check(ev('S.ex.some(c => c.n === "Riese") && !S.gy.length'), 'Riese aus meinem Friedhof verbannt');

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
