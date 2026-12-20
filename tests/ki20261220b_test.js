// KI verbessern (20.12.2026, Paket 2): Deceit (Zurückschicken, Abwerfen), Spring-Loaded Sawblades, Red XIII, Springbloom Druid, Captain James T. Kirk, Rapacious Guest, Vexing Bauble/Boromir der KI. Kartentext aus oracle_decks.json (Scryfall).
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
  const kr = (n, pw = 3, tg = 3) => { w.__k = ev('newCard')({...OD[n], img:null, pw, tg}); ev('BOT.bf.push(window.__k)'); return w.__k; };
  const lib = () => ev('BOT.library = Array(10).fill(0).map((_, i) => newCard({n:"Lib" + i, type:"Basic Land — " + (i % 2 ? "Forest" : "Island"), o:"", img:null}))');

  // Deceit mit {U}{U} und {B}{B}: schickt meine beste bleibende Karte zurück und nimmt mir die beste Nichtland-Karte
  reset(); const dr = mine('Drache', 'Creature — Dragon', 'Flying', '{4}{R}{R}', 6, 6, 6); ev('S.hand.push(newCard({n:"Wrath", type:"Sorcery", o:"Destroy all creatures.", mc:"{2}{W}{W}", cmc:4, img:null}), newCard({n:"Ebene", type:"Basic Land — Plains", o:"", img:null}))');
  const de = kr('Deceit', 5, 5); de._spent = {U:2, B:3}; W('botEtb(window.__k)'); await wait(30);
  check(ev('S.gy.some(c => c.n === "Drache")') && ev('S.hand.some(c => c.n === "Wrath")') && ev('S.hand.some(c => c.n === "Ebene")'), 'Deceit (UU, BB): Drache zurück auf die Hand und gleich abgeworfen');
  reset(); mine('Drache', 'Creature — Dragon', 'Flying', '{4}{R}{R}', 6, 6, 6); const de2 = kr('Deceit', 5, 5); de2._spent = {U:5}; ev('S.hand.push(newCard({n:"Wrath", type:"Sorcery", o:"", mc:"{2}{W}{W}", cmc:4, img:null}))'); W('botEtb(window.__k)'); await wait(30);
  check(ev('S.hand.some(c => c.n === "Drache")') && ev('S.hand.some(c => c.n === "Wrath")'), 'Deceit (nur Blau): kein Abwerfen');

  // Sawblades: 5 Schaden an meine getappte Kreatur
  reset(); const t1 = mine('Getappt', 'Creature — Giant', '', '{4}{G}', 5, 5, 5); t1.tap = true; mine('Ungetappt', 'Creature — Giant', '', '{5}{G}', 6, 6, 5); kr('Spring-Loaded Sawblades // Bladewheel Chariot'); W('botEtb(window.__k)'); await wait(30);
  check(ev('S.gy.some(c => c.n === "Getappt")') && ev('S.bf.some(c => c.n === "Ungetappt")'), 'Sawblades: nur die getappte Kreatur stirbt');

  // Red XIII: Ausrüstung aus dem Friedhof auf die Hand
  reset(); ev('BOT.gy.push(newCard({n:"Schwert", type:"Artifact — Equipment", o:"Equip {2}", mc:"{3}", cmc:3, img:null}), newCard({n:"Bär", type:"Creature — Bear", o:"", mc:"{1}{G}", cmc:2, pw:2, tg:2, img:null}))'); kr('Red XIII, Proud Warrior'); W('botEtb(window.__k)');
  check(ev('BOT.hand.map(c => c.n).join()') === 'Schwert', 'Red XIII: Schwert auf die Hand');

  // Springbloom Druid: ein Land opfern, zwei Standardländer getappt
  reset(); lands(3); lib(); kr('Springbloom Druid', 1, 1); W('botEtb(window.__k)');
  check(ev('BOT.bf.filter(isLand).length') === 4 && ev('BOT.bf.filter(c => isLand(c) && c.tap).length') === 2 && ev('BOT.library.length') === 8, `Springbloom Druid: 3 − 1 + 2 Länder (${ev('BOT.bf.filter(isLand).length')})`);

  // Captain Kirk: mit Handkarten ein Token, ohne Handkarten alles; beim Angriff mit 3 Kreaturen +1/+0
  reset(); ev('BOT.hand.push(newCard({n:"X", type:"Sorcery", o:"", mc:"{9}", cmc:9, img:null}))'); kr('Captain James T. Kirk', 3, 3); W('botEtb(window.__k)');
  check(ev('BOT.bf.filter(c => c.tok && /Officer/.test(c.n + c.type)).length') === 1 && ev('BOT.hand.length') === 1, 'Kirk mit Handkarte: ein Officer-Token');
  reset(); lib(); const ck = kr('Captain James T. Kirk', 3, 3); W('botEtb(window.__k)'); w.__ck = ck;
  check(ev('BOT.bf.filter(c => c.tok && /Officer/.test(c.n + c.type)).length') === 1 && W('power(window.__ck)') === 4, `Kirk ohne Handkarten: Token und +1/+0 (${W('power(window.__ck)')})`);
  reset(); ev('BOT.hand.push(newCard({n:"X", type:"Sorcery", o:"", mc:"{9}", cmc:9, img:null}))'); const ka = kr('Captain James T. Kirk', 3, 3); ka.sick = false; for(const n of ['Bär', 'Wolf']){ w.__x = ev('newCard')({n, type:'Creature — Bear', o:'', mc:'{1}{G}', cmc:2, pw:2, tg:2, img:null}); ev('BOT.bf.push(window.__x)'); } w.__ka = ka; w.__a = [ka]; W('botAtkTriggers(window.__a)');
  check(W('power(window.__ka)') === 4, `Kirk greift mit 3 Kreaturen an: +1/+0 (${W('power(window.__ka)')})`);

  // Rapacious Guest verlässt das Spiel: ich verliere Leben in Höhe seiner Stärke
  reset(); const rg = kr('Rapacious Guest', 4, 4); W('botScan()'); W('botToZone(window.__k, "gy")'); await wait(30);
  check(ev('S.life') === 16, `Rapacious Guest stirbt: ich verliere 4 (${ev('S.life')})`);

  // Vexing Bauble der KI: kontert meinen Zauber ohne Mana, nicht mit Mana
  reset(); kr('Vexing Bauble'); w.__z = ev('newCard')({n:'Gratis', type:'Instant', o:'Draw a card.', mc:'{3}{U}', cmc:4, img:null}); w.__z.lastFree = true;
  check(ev('botVexHit(window.__z)') !== null, 'Vexing Bauble trifft einen Zauber ohne Mana');
  w.__z.lastFree = false; check(ev('botVexHit(window.__z)') === null, 'mit Mana bezahlt: nicht');
  // die KI wirkt selbst keinen Gratis-Zauber, solange Bauble im Spiel ist
  w.__f = ev('newCard')({n:'Force', type:'Instant', o:'You may pay 1 life and exile a blue card from your hand rather than pay this spell\'s mana cost.\nCounter target spell.', mc:'{3}{U}{U}', cmc:5, img:null}); ev('BOT.hand.push(window.__f, newCard({n:"Blau", type:"Instant", o:"", mc:"{U}", cmc:1, img:null}))');
  check(W('freePlan(window.__f)') === null, 'KI: kein Force of Will gratis mit Vexing Bauble im Spiel');
  reset(); w.__f = ev('newCard')({n:'Force', type:'Instant', o:'You may pay 1 life and exile a blue card from your hand rather than pay this spell\'s mana cost.\nCounter target spell.', mc:'{3}{U}{U}', cmc:5, img:null}); ev('BOT.hand.push(window.__f, newCard({n:"Blau", type:"Instant", o:"", mc:"{U}", cmc:1, img:null}))');
  check(W('freePlan(window.__f)') !== null, 'ohne Bauble: Force gratis möglich');
  // Boromir der KI: «an opponent» – mein Gratis-Zauber
  reset(); kr('Boromir, Warden of the Tower', 3, 3); w.__z.lastFree = true; check(ev('botVexHit(window.__z)') !== null, 'Boromir der KI kontert meinen Gratis-Zauber');

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
