// KI verbessern (19.12.2026, Paket 5): verliehenes Flashback der KI (Snapcaster Mage, Flashback, Past in Flames); Tataru Taru; Petrified Hamlet; Verwandeln mit Mana (Bloodline Keeper, Jennifer Walters); Moonshadow; Sneaky Snacker; Wan Shi Tong. Kartentext aus oracle_decks.json (Scryfall).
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
  const gySpell = (n, mc, cmc, o = 'Draw two cards.') => { w.__g = ev('newCard')({n, type:'Sorcery', o, mc, cmc, img:null}); ev('BOT.gy.push(window.__g)'); return w.__g; };
  const libFill = () => ev('BOT.library = Array(20).fill(0).map((_, i) => newCard({n:"Island" + i, type:"Basic Land — Island", o:"", img:null}))');

  // 1: Snapcaster Mage
  reset(); libFill(); lands(4, 'Basic Land — Island'); const br = gySpell('Grübeln', '{1}{U}', 2); w.__s = ev('newCard')({...OD['Snapcaster Mage'], img:null, pw:2, tg:1}); ev('BOT.bf.push(window.__s)'); W('botEtb(window.__s)');
  check(W('botFbGranted(window.__g)'), 'Snapcaster Mage: Grübeln hat Flashback');
  const h0 = ev('BOT.hand.length'); check(W('botFlashback(0)'), 'KI wirkt Grübeln aus dem Friedhof'); check(ev('BOT.hand.length') === h0 + 2 && ev('BOT.ex.some(c => c.n === "Grübeln")'), 'zieht zwei, Grübeln im Exil');
  ev('TURN = {active:BOT_ID, n:31, starter:BOT_ID, phase:2}'); gySpell('Grübeln 2', '{1}{U}', 2); check(!W('botFbGranted(window.__g)'), 'im nächsten Zug kein Flashback mehr');

  // 2: Flashback (Spontanzauber)
  reset(); libFill(); lands(1, 'Basic Land — Mountain'); lands(2, 'Basic Land — Island'); gySpell('Grübeln', '{1}{U}', 2); realHand('Flashback');
  check(W('botFbCast(0)'), 'KI wirkt Flashback'); const h1 = ev('BOT.hand.length'); check(W('botFlashback(0)') && ev('BOT.hand.length') === h1 + 2, 'und danach Grübeln aus dem Friedhof');
  reset(); libFill(); lands(1, 'Basic Land — Mountain'); gySpell('Grübeln', '{1}{U}', 2); realHand('Flashback'); check(!W('botFbCast(0)'), 'ohne Mana für beides kein Flashback');

  // 3: Past in Flames
  reset(); libFill(); lands(2, 'Basic Land — Mountain'); lands(4, 'Basic Land — Island'); gySpell('Einsicht A', '{U}', 1); gySpell('Einsicht B', '{U}', 1); realHand('Past in Flames');
  check(W('botFbCast(0)'), 'KI wirkt Past in Flames'); const h2 = ev('BOT.hand.length'); W('botFlashback(0)'); check(ev('BOT.hand.length') === h2 + 4, `beide Zauber aus dem Friedhof (${ev('BOT.hand.length') - h2} Karten)`);

  // 4: Tataru Taru
  reset(); libFill(); ev('S.library = Array(5).fill(0).map((_, i) => newCard({n:"Wald" + i, type:"Basic Land — Forest", o:"", img:null}))');
  w.__t = ev('newCard')({...OD['Tataru Taru'], img:null, pw:1, tg:3}); ev('BOT.bf.push(window.__t)'); const bh = ev('BOT.hand.length'), mh = ev('S.hand.length'); W('botEtb(window.__t)'); await wait(100);
  check(ev('BOT.hand.length') === bh + 1, 'Tataru Taru: KI zieht 1');
  const ja = [...d.querySelectorAll('button')].find(b => b.textContent === 'Ja'); check(!!ja, 'Dialog: darf ich ziehen?'); if(ja) ja.click(); await wait(100); check(ev('S.hand.length') === mh + 1, 'ich ziehe eine Karte');
  const tr = () => ev('BOT.bf.filter(c => /Treasure/.test(c.n + c.type)).length');
  W('botTrig("odraw", {pid:me.id, n:1, nths:[1], late:1})'); check(tr() === 1 && ev('BOT.bf.find(c => /Treasure/.test(c.n + c.type)).tap'), 'ich ziehe im Zug der KI: getapptes Treasure');
  W('botTrig("odraw", {pid:me.id, n:1, nths:[2], late:1})'); check(tr() === 1, 'nur einmal pro Zug');
  ev('TURN = {active:me.id, n:31, starter:BOT_ID, phase:2}'); W('botTrig("odraw", {pid:me.id, n:1, nths:[1], late:1})'); check(tr() === 1, 'in meinem eigenen Zug nichts');

  // 5: Petrified Hamlet nennt mein Land mit Fähigkeit
  reset(); const ml = mine('Fabrikland', 'Land', '{T}: Add {C}.\n{2}, {T}: Draw a card.', '', 0); mine('Forest', 'Basic Land — Forest', '', '', 0);
  w.__p = ev('newCard')({...OD['Petrified Hamlet'], img:null}); ev('BOT.bf.push(window.__p)'); W('botEtb(window.__p)'); check(w.__p.chosen === 'Fabrikland', `Petrified Hamlet nennt Fabrikland (${w.__p.chosen})`);
  ev('injectBot(); commit()'); w.__m = ml; ev('activateAbility(window.__m, {text:"Draw a card.", line:"{2}, {T}: Draw a card."})'); await wait(100); check(/Petrified Hamlet:<\/b> Fähigkeiten von Fabrikland/.test(d.body.innerHTML), 'meine Fähigkeit ist gesperrt');

  // 6: Verwandeln mit Mana
  const vamp = k => { for(let i = 0; i < k; i++){ w.__v = ev('newCard')({n:'Vampir' + i, type:'Creature — Vampire', o:'', mc:'{1}{B}', cmc:2, pw:2, tg:2, img:null}); ev('BOT.bf.push(window.__v)'); } };
  reset(); lands(1, 'Basic Land — Swamp'); w.__k = ev('newCard')({...OD['Bloodline Keeper // Lord of Lineage'], img:null, pw:3, tg:3, n2:'Lord of Lineage', t2:'Creature — Vampire', o2:'Flying', pw2:5, tg2:5}); ev('BOT.bf.push(window.__k)'); vamp(3);
  W('botTransformAbils(0)'); check(w.__k.n !== 'Lord of Lineage', 'Bloodline Keeper: mit vier Vampiren keine Verwandlung');
  vamp(1); W('botTransformAbils(0)'); check(w.__k.n === 'Lord of Lineage' && ev('BOT.bf.filter(c => isLand(c) && c.tap).length') === 1, `fünf Vampire: verwandelt für {B} (${w.__k.n})`);
  reset(); lands(3, 'Basic Land — Plains'); lands(3, 'Basic Land — Forest'); w.__j = ev('newCard')({...OD['Jennifer Walters // The Sensational She-Hulk'], img:null, pw:1, tg:3, n2:'The Sensational She-Hulk', t2:'Legendary Creature — Human Hero', o2:'', pw2:6, tg2:6}); ev('BOT.bf.push(window.__j)');
  W('botTransformAbils(0)'); check(w.__j.n === 'The Sensational She-Hulk', 'Jennifer Walters verwandelt sich mit sechs Ländern');

  // 7: Moonshadow verliert -1/-1-Marken
  reset(); await wait(20); w.__ms = ev('newCard')({...OD['Moonshadow'], img:null, pw:7, tg:7}); ev('BOT.bf.push(window.__ms)'); W('botEnterState(window.__ms)'); W('botScan()'); check(w.__ms.c === -6, 'Moonshadow kommt mit sechs -1/-1-Marken');
  w.__x = ev('newCard')({n:'Stein', type:'Artifact', o:'', img:null}); ev('BOT.bf.push(window.__x)'); W('botScan()'); W('botToZone(window.__x, "gy")'); W('botScan()'); check(w.__ms.c === -5, `bleibende Karte in den Friedhof: eine Marke weniger (${w.__ms.c})`);

  // 8: Sneaky Snacker kommt beim dritten Ziehen zurück
  reset(); libFill(); w.__sn = ev('newCard')({...OD['Sneaky Snacker'], img:null, pw:2, tg:1}); ev('BOT.gy.push(window.__sn)'); ev('BOT._dT = null');
  W('botDraw(1)'); W('botDraw(1)'); check(ev('BOT.gy.includes(window.__sn)'), 'nach zwei Karten noch im Friedhof'); W('botDraw(1)');
  check(ev('BOT.bf.includes(window.__sn)') && w.__sn.tap, 'beim dritten Ziehen getappt zurück im Spiel');
  // 9: Wan Shi Tong, wenn ich meine Bibliothek durchsuche
  reset(); libFill(); ev('S.library = [newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null}), newCard({n:"Insel", type:"Basic Land — Island", o:"", img:null})]');
  w.__wt = ev('newCard')({...OD['Wan Shi Tong, Librarian'], img:null, pw:1, tg:1}); ev('BOT.bf.push(window.__wt)'); const wh = ev('BOT.hand.length');
  ev('searchStep({what:"basic land", to:"hand"}, {n:"Test", o:"Search your library for a basic land card, put it into your hand, then shuffle."}, {})'); await wait(100); ev('closeModal && closeModal()');
  check((w.__wt.c || 0) === 1 && ev('BOT.hand.length') === wh + 1, `Wan Shi Tong: Marke und Karte, wenn ich suche (${w.__wt.c}, ${ev('BOT.hand.length') - wh})`);

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
