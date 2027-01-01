// KI verbessern (01.01.2027): Duskwatch Recruiter (Selektion mit Restmana), Fable of the Mirror-Breaker Kapitel II (Karten tauschen), Bloodline Keeper (Verwandeln mit fünf Vampiren), Prepared (Emeritus of Woe, Scheming Silvertongue), Sign in Blood, Schaden «any target» mit mehreren Gegnern. Kartentext aus oracle_decks.json/oracle_faces.json (Scryfall).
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
  const land = (n, type) => { w.__l = ev('newCard')({n, type, o:'', img:null}); ev('BOT.bf.push(window.__l)'); return w.__l; };
  const OF = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_faces.json'), 'utf8')).map(f => [f[5], f]));
  const lib = (arr) => { w.__lib = arr; ev('BOT.library = window.__lib.map(x => newCard({...x, img:null}))'); };
  const crL = k => Array(k).fill(0).map((_, i) => ({n:'Krieger' + i, type:'Creature — Human', o:'', mc:'{1}{G}', cmc:2, pw:2, tg:2}));
  const laL = k => Array(k).fill(0).map((_, i) => ({n:'Wald' + i, type:'Basic Land — Forest', o:''}));
  // Duskwatch Recruiter: {2}{G} mit Restmana, höchstens zweimal pro Zug, nimmt eine Kreatur
  reset(); for(let i = 0; i < 7; i++) land('Wald' + i, 'Basic Land — Forest'); w.__d = ev('newCard')({...OD['Duskwatch Recruiter // Krallenhorde Howler'], img:null}); ev('BOT.bf.push(window.__d)');
  lib([...laL(2), crL(1)[0], ...laL(1), {n:'Bär', type:'Creature — Bear', o:'', mc:'{1}{G}', cmc:2, pw:2, tg:2}, ...laL(8)]);
  W('botActExtra(0)'); check(ev('BOT.hand.filter(c => isCreature(c)).length') === 2 && ev('BOT.bf.filter(c => isLand(c) && c.tap).length') === 6, `Duskwatch: zweimal aktiviert, zwei Kreaturen auf der Hand (Hand ${ev('BOT.hand.map(c => c.n).join(",")')})`);
  check(ev('BOT.library.slice(-4).every(c => isLand(c))'), 'Duskwatch: Rest unter die Bibliothek');
  ev('BOT.bf.forEach(c => c.tap = false)'); W('botActExtra(0)'); check(ev('BOT.bf.filter(c => isLand(c) && c.tap).length') === 0, 'Duskwatch: im selben Zug nicht ein drittes Mal');
  reset(); for(let i = 0; i < 3; i++) land('Wald' + i, 'Basic Land — Forest'); w.__d = ev('newCard')({...OD['Duskwatch Recruiter // Krallenhorde Howler'], img:null}); ev('BOT.bf.push(window.__d)'); lib([...crL(3), ...laL(10)]);
  W('botActExtra(3)'); check(ev('BOT.hand.length') === 0, 'Duskwatch: nicht mit dem zurückgehaltenen Mana');
  // Fable of the Mirror-Breaker: Kapitel II wirft überzählige Länder und zu teure Zauber ab
  reset(); for(let i = 0; i < 5; i++) land('Berg' + i, 'Basic Land — Mountain'); lib([...crL(5)]);
  w.__f = ev('newCard')({...OD['Fable of the Mirror-Breaker // Reflection of Kiki-Jiki'], img:null}); ev('BOT.bf.push(window.__f)');
  ev('BOT.hand.push(newCard({n:"Land1", type:"Basic Land — Mountain", o:"", img:null}), newCard({n:"Riese", type:"Creature — Giant", o:"", mc:"{9}{R}", cmc:10, pw:10, tg:10, img:null}), newCard({n:"Bolt", type:"Instant", o:"Lightning Bolt deals 3 damage to any target.", mc:"{R}", cmc:1, img:null}))');
  W('botSagaChapter(window.__f, 2)'); check(ev('BOT.hand.map(c => c.n).sort().join(",")') === 'Bolt,Krieger0,Krieger1' && ev('BOT.gy.length') === 2, `Fable II: Land und Riese abgeworfen, zwei gezogen (Hand ${ev('BOT.hand.map(c => c.n).join(",")')})`);
  reset(); land('Berg', 'Basic Land — Mountain'); lib([...crL(5)]); ev('BOT.hand.push(newCard({n:"Land1", type:"Basic Land — Mountain", o:"", img:null}))'); W('botSagaChapter(window.__f, 2)');
  check(ev('BOT.hand.map(c => c.n).join(",")') === 'Land1', 'Fable II: mit wenig Ländern behält die KI ihr Land');
  // Bloodline Keeper: Verwandeln erst mit fünf Vampiren
  const bk = () => { const f = OF['Bloodline Keeper // Lord of Lineage']; w.__b = ev('newCard')({...OD['Bloodline Keeper // Lord of Lineage'], pw:3, tg:3, n2:f[0], t2:f[1], o2:f[2], pw2:f[6], tg2:f[7], img:null}); ev('BOT.bf.push(window.__b)'); return w.__b; };
  reset(); land('Sumpf', 'Basic Land — Swamp'); land('Sumpf2', 'Basic Land — Swamp'); bk(); for(let i = 0; i < 3; i++) ev('BOT.bf.push(newCard({n:"Vamp' + i + '", type:"Token Creature — Vampire", o:"Flying", pw:2, tg:2, img:null}))');
  W('botTransformAbils(0)'); check(ev('BOT.bf.find(c => c.n === "Bloodline Keeper // Lord of Lineage" || c.n === "Bloodline Keeper")') != null && !ev('BOT.bf.some(c => c.n === "Lord of Lineage")'), 'Bloodline Keeper: mit vier Vampiren keine Verwandlung');
  ev('BOT.bf.push(newCard({n:"Vamp9", type:"Token Creature — Vampire", o:"Flying", pw:2, tg:2, img:null}))'); W('botTransformAbils(0)');
  check(ev('BOT.bf.some(c => c.n === "Lord of Lineage")'), 'Bloodline Keeper: mit fünf Vampiren verwandelt');
  // Prepared: Emeritus of Woe kommt vorbereitet ins Spiel, die KI wirkt eine Kopie von Demonic Tutor
  const prep = (nm, pw, tg) => { const f = OF[nm]; w.__e = ev('newCard')({...OD[nm], pw, tg, n2:f[0], t2:f[1], o2:f[2], mc2:f[3], img:null}); return w.__e; };
  reset(); for(let i = 0; i < 6; i++) land('Sumpf' + i, 'Basic Land — Swamp'); const em = prep('Emeritus of Woe // Demonic Tutor', 3, 3); ev('BOT.hand.push(window.__e)');
  lib([...laL(6), {n:'Grosser Drache', type:'Creature — Dragon', o:'Flying', mc:'{3}{B}', cmc:4, pw:6, tg:6}]);
  W('castFromHand(window.__e, castPlan(window.__e))'); check(em.prepared === true, 'Emeritus of Woe: kommt vorbereitet ins Spiel (KI)');
  W('botPrepared(0)'); check(!em.prepared && ev('BOT.hand.some(c => c.n === "Grosser Drache")') && !ev('[...BOT.gy, ...BOT.ex, ...BOT.hand].some(c => c.n === "Demonic Tutor")'), `Emeritus: Kopie von Demonic Tutor sucht den Drachen, Kopie verschwindet (Hand ${ev('BOT.hand.map(c => c.n).join(",")')})`);
  W('botPrepared(0)'); check(ev('BOT.hand.length') === 1, 'Emeritus: nicht mehr vorbereitet, keine zweite Kopie');
  reset(); land('Sumpf', 'Basic Land — Swamp'); const em2 = prep('Emeritus of Woe // Demonic Tutor', 3, 3); em2.prepared = true; ev('BOT.bf.push(window.__e)'); lib([...laL(8)]);
  W('botPrepared(0)'); check(em2.prepared === true, 'Emeritus: ohne {1}{B} keine Kopie');
  // Scheming Silvertongue → Sign in Blood: zieht zwei
  reset(); for(let i = 0; i < 2; i++) land('Sumpf' + i, 'Basic Land — Swamp'); const sg = prep('Scheming Silvertongue // Sign in Blood', 2, 2); sg.prepared = true; ev('BOT.bf.push(window.__e)'); lib([...laL(10)]);
  W('botPrepared(0)'); check(!sg.prepared && ev('BOT.hand.length') === 2, `Silvertongue: Kopie von Sign in Blood, zieht 2 (Leben ${ev('BOT.life')})`);
  // «becomes prepared»: Emeritus im Endsegment nach zwei gestorbenen Kreaturen, Silvertongue zu Beginn des zweiten Hauptsegments nach 2 Lebenspunkten
  reset(); const em3 = prep('Emeritus of Woe // Demonic Tutor', 3, 3); em3.prepared = false; em3.sick = false; ev('BOT.bf.push(window.__e)');
  W('botTrig("end", {})'); check(!em3.prepared, 'Emeritus: ohne gestorbene Kreaturen nicht vorbereitet');
  ev('S.oppDiedTK = turnKey(); S.oppDiedN = 2'); W('botTrig("end", {})'); check(em3.prepared === true, 'Emeritus: zwei Kreaturen gestorben – vorbereitet');
  reset(); const sg2 = prep('Scheming Silvertongue // Sign in Blood', 2, 2); sg2.prepared = false; ev('BOT.bf.push(window.__e)');
  W('botLifeT()'); ev('TURN.n = 41'); W('botLifeT()'); W('botTrig("main2", {})'); check(!sg2.prepared, 'Silvertongue: ohne Lebensgewinn nicht vorbereitet');
  ev('BOT.life += 3'); W('botLifeT()'); W('botTrig("main2", {})'); check(sg2.prepared === true, 'Silvertongue: 3 Leben erhalten – vorbereitet');
  // Schaden «any target» mit zwei Gegnern: tödlich für die andere KI, sonst der Gegner mit dem wenigsten Leben
  reset(); ev('startBot("Zwei", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})), "bot2")'); ev('useBot("bot"); injectBot(); commit()');
  ev('BOTS.bot2.life = 3; S.life = 40'); w.__s = ev('newCard')({n:'Funke', type:'Creature — Elemental', o:'', pw:1, tg:1, img:null}); ev('BOT.bf.push(window.__s)');
  W('botDmgAny(window.__s, 4)'); check(ev('BOTS.bot2.life') === -1 && ev('S.life') === 40, `any target: tödlich für KI 2 statt an mich (KI 2 ${ev('BOTS.bot2.life')}, ich ${ev('S.life')})`);
  ev('BOTS.bot2.life = 10; S.life = 40'); W('botDmgAny(window.__s, 2)'); check(ev('BOTS.bot2.life') === 8 && ev('S.life') === 40, 'any target: Gegner mit dem wenigsten Leben (KI 2)');
  ev('BOTS.bot2.life = 30; S.life = 5'); W('botDmgAny(window.__s, 5)'); check(ev('S.life') === 0, 'any target: für mich tödlich geht an mich');
  ev('BOTS.bot2.life = 12; S.life = 30'); W('botFx(window.__s, "target opponent loses 3 life", {kind:"self", c:window.__s, pid:"bot"}, false)'); check(ev('BOTS.bot2.life') === 9 && ev('S.life') === 30, 'target opponent loses: KI 2 mit weniger Leben');
  ev('BOTS.bot2.active = false; delete BOTS.bot2; useBot("bot")');
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
