// KI verbessern (20.12.2026, Paket 3): aktivierte Fähigkeiten der KI – Reassembling Skeleton, Faerie Macabre, Shattered Acolyte, Cankerbloom, Vilis, Scattershot Archer, Ghost Quarter, Command Beacon; Paket 4: Hullbreaker Horror, Skullsnatcher, Lander-Token (Horizon Explorer, Biotech Specialist). Kartentext aus oracle_decks.json (Scryfall).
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
  const kr = (n, pw = 3, tg = 3) => { w.__k = ev('newCard')({...OD[n], img:null, pw, tg}); w.__k.sick = false; ev('BOT.bf.push(window.__k)'); return w.__k; };
  const swamps = k => { for(let i = 0; i < k; i++){ w.__l = ev('newCard')({n:'Sumpf' + i, type:'Basic Land — Swamp Forest', o:'', img:null}); ev('BOT.bf.push(window.__l)'); } };
  const nada = () => ev('BOT.hand = []; BOT.library = Array(20).fill(0).map((_, i) => newCard({n:"Lib" + i, type:"Basic Land — Forest", o:"", img:null}))');

  // Reassembling Skeleton kommt mit Restmana aus dem Friedhof zurück (getappt)
  reset(); swamps(3); nada(); w.__s = ev('newCard')({...OD['Reassembling Skeleton'], img:null, pw:1, tg:1}); ev('BOT.gy.push(window.__s)'); W('botActExtra(0)');
  check(ev('BOT.bf.includes(window.__s)') && w.__s.tap, 'Reassembling Skeleton: getappt zurück ins Spiel');
  reset(); swamps(1); nada(); w.__s = ev('newCard')({...OD['Reassembling Skeleton'], img:null, pw:1, tg:1}); ev('BOT.gy.push(window.__s)'); W('botActExtra(0)'); check(ev('BOT.gy.includes(window.__s)'), 'ohne genug Mana bleibt er im Friedhof');

  // Faerie Macabre: verbannt meinen grossen Friedhofs-Drachen und eine Flashback-Karte, nicht aber Ländern
  reset(); nada(); w.__f = ev('newCard')({...OD['Faerie Macabre'], img:null, pw:2, tg:2}); ev('BOT.hand.push(window.__f)');
  ev('S.gy.push(newCard({n:"Drache", type:"Creature — Dragon", o:"Flying", mc:"{6}{B}{B}", cmc:8, pw:8, tg:8, img:null}), newCard({n:"Rückblick", type:"Sorcery", o:"Draw two cards.\\nFlashback {3}{U}", mc:"{1}{U}", cmc:2, img:null}), newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null}))');
  W('botActExtra(0)'); check(ev('S.ex.length') === 2 && ev('S.gy.map(c => c.n).join()') === 'Wald' && ev('BOT.gy.includes(window.__f)'), `Faerie Macabre: zwei Karten verbannt (${ev('S.ex.map(c => c.n).join()')})`);
  reset(); nada(); w.__f = ev('newCard')({...OD['Faerie Macabre'], img:null, pw:2, tg:2}); ev('BOT.hand.push(window.__f)'); ev('S.gy.push(newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null}))'); W('botActExtra(0)');
  check(ev('BOT.hand.includes(window.__f)'), 'nichts Wertvolles im Friedhof: Faerie Macabre bleibt auf der Hand');

  // Shattered Acolyte gegen meine Rhystic Study, nicht gegen einen Schatz
  reset(); swamps(2); nada(); mine('Rhystic', 'Enchantment', 'Whenever an opponent casts a spell, you may draw a card unless that player pays {1}.', '{2}{U}', 3); kr('Shattered Acolyte', 2, 1); W('botActExtra(0)');
  check(ev('S.gy.some(c => c.n === "Rhystic")') && ev('BOT.gy.some(c => c.n === "Shattered Acolyte")'), 'Shattered Acolyte zerstört Rhystic Study');
  reset(); swamps(2); nada(); w.__t = mine('Treasure', 'Token Artifact — Treasure', '{T}, Sacrifice this artifact: Add one mana of any color.', '', 0); w.__t.tok = true; kr('Shattered Acolyte', 2, 1); W('botActExtra(0)');
  check(ev('S.bf.some(c => c.n === "Treasure")'), 'nicht gegen ein Treasure');
  // Cankerbloom: Modus «Destroy target artifact»
  reset(); swamps(2); nada(); mine('Ring', 'Artifact', '{T}: Add {C}{C}.\n{T}: Draw a card.', '{4}', 4); kr('Cankerbloom', 3, 2); W('botActExtra(0)');
  check(ev('S.gy.some(c => c.n === "Ring")'), 'Cankerbloom zerstört mein Artefakt');

  // Vilis: -1/-1 auf meine 1/1-Kreaturen (2 Leben je)
  reset(); swamps(3); nada(); mine('Elfe', 'Creature — Elf Druid', '{T}: Add {G}.', '{G}', 1, 1, 1); mine('Vogel', 'Creature — Bird', 'Flying', '{W}', 1, 1, 1); mine('Riese', 'Creature — Giant', '', '{4}{R}', 5, 5, 5); ev('BOT.life = 30'); kr('Vilis, Broker of Blood', 8, 8); W('botActExtra(0)'); await wait(30);
  check(ev('S.gy.length') === 2 && ev('S.bf.some(c => c.n === "Riese")') && ev('BOT.life') === 26, `Vilis tötet zwei 1/1 für 4 Leben (Friedhof ${ev('S.gy.length')}, Leben ${ev('BOT.life')})`);

  // Scattershot Archer: meine 1/1-Flieger sterben
  reset(); nada(); mine('Vogel', 'Creature — Bird', 'Flying', '{W}', 1, 1, 1); mine('Fee', 'Creature — Faerie', 'Flying\nWhenever this creature deals combat damage to a player, draw a card.', '{1}{U}', 2, 1, 1); kr('Scattershot Archer', 1, 1); W('botActExtra(0)');
  check(ev('S.gy.length') === 2, 'Scattershot Archer: beide Flieger tot');

  // Ghost Quarter gegen Gaea's Cradle, ich bekomme ein Standardland
  reset(); swamps(4); nada(); kr('Ghost Quarter'); mine("Gaea's Cradle", 'Legendary Land', '{T}: Add {G} for each creature you control.', '', 0); ev('S.library = [newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null}), newCard({n:"Zauber", type:"Sorcery", o:"", img:null})]');
  W('botSacAbils(0)'); await wait(30); check(ev('S.gy.some(c => c.n === "Gaea\'s Cradle")') && ev('S.bf.some(c => c.n === "Wald")') && !ev('BOT.bf.some(c => c.n === "Ghost Quarter")'), 'Ghost Quarter: Cradle zerstört, ich erhalte einen Wald');
  reset(); swamps(4); nada(); kr('Ghost Quarter'); mine('Plains', 'Basic Land — Plains', '', '', 0); W('botSacAbils(0)'); check(ev('BOT.bf.some(c => c.n === "Ghost Quarter")'), 'nicht gegen ein Standardland');

  // Command Beacon: Commander mit Steuer 4 auf die Hand
  reset(); swamps(5); nada(); kr('Command Beacon'); w.__c = ev('newCard')({n:'Kommandant', type:'Legendary Creature — Human', o:'', mc:'{2}{B}', cmc:3, pw:3, tg:3, img:null}); ev('BOT.cz = [window.__c]; BOT.cmdCasts = 2'); W('botSacAbils(0)');
  check(ev('BOT.hand.includes(window.__c)') && !ev('BOT.cz.length'), 'Command Beacon: Commander auf die Hand');
  reset(); swamps(5); nada(); kr('Command Beacon'); ev('BOT.cz = [window.__c]; BOT.cmdCasts = 0'); W('botSacAbils(0)'); check(ev('BOT.cz.length') === 1, 'ohne Steuer: bleibt in der Kommandozone');

  // Paket 4: Hullbreaker Horror – jeder Zauber der KI schickt meine beste bleibende Karte zurück
  reset(); swamps(2); nada(); mine('Drache', 'Creature — Dragon', 'Flying', '{4}{R}{R}', 6, 6, 6); mine('Wald', 'Basic Land — Forest', '', '', 0); kr('Hullbreaker Horror', 7, 8);
  w.__z = ev('newCard')({n:'Gedanke', type:'Instant', o:'Draw a card.', mc:'{U}', cmc:1, img:null}); ev('BOT.hand.push(window.__z)'); W('castFromHand(window.__z, {srcs:[], life:0})'); await wait(30);
  check(ev('S.hand.some(c => c.n === "Drache")') && ev('S.bf.some(c => c.n === "Wald")'), 'Hullbreaker Horror: Drache zurück auf die Hand, Land bleibt');
  // Skullsnatcher: Kampfschaden an mich verbannt zwei Karten aus meinem Friedhof
  reset(); nada(); const sk = kr('Skullsnatcher', 2, 1); ev('S.gy.push(newCard({n:"Drache", type:"Creature — Dragon", o:"Flying", mc:"{6}{B}{B}", cmc:8, pw:8, tg:8, img:null}), newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null}), newCard({n:"Blitz", type:"Instant", o:"Deal 3.", mc:"{R}", cmc:1, img:null}))');
  w.__h = [{a:sk, amount:2}]; W(`botTrig("dmg", {c:window.__k, much:2, victim:me.id, pid:me.id, first:true, atk:[window.__k]})`); await wait(30);
  check(ev('S.ex.length') === 2 && ev('S.gy.map(c => c.n).join()') === 'Wald', `Skullsnatcher: Drache und Blitz verbannt, Wald bleibt (${ev('S.gy.map(c => c.n).join()')})`);
  // Lander-Token: Horizon Explorer greift an → Lander; die KI opfert ihn für ein Standardland
  reset(); swamps(3); nada(); const he = kr('Horizon Explorer', 3, 2); W(`botTrig("attack", {atk:[window.__k], victim:me.id})`);
  const ld = ev('BOT.bf.find(c => c.n === "Lander")'); check(!!ld && /Search your library for a basic land/.test(ld.o), 'Horizon Explorer: Lander-Token');
  ev('BOT.hand = [newCard({n:"Teuer", type:"Creature — Giant", o:"", mc:"{7}{G}", cmc:8, pw:8, tg:8, img:null})]'); W('botSacAbils(0)');
  check(!ev('BOT.bf.some(c => c.n === "Lander")') && ev('BOT.bf.filter(isLand).length') === 4, `die KI opfert den Lander für ein Land (${ev('BOT.bf.filter(isLand).length')} Länder)`);
  // ich selbst: Lander-Token mit Fähigkeit
  check(/Search your library/.test(ev('LOCAL_TOKENS.lander.o')), 'Lander auch für mich als Token bekannt');

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
