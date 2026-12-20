// KI verbessern (20.12.2026, Paket 1): weitere Eintritts-Auslöser der KI – Ghalta, Farmer Cotton, Korvold (Eintritt und Angriff), The Sackville-Bagginses, Goblin Engineer, Ugin's Labyrinth, Goblin Bushwhacker (Kicker), Incarnations («if {G}{G} was spent»). Kartentext aus oracle_decks.json (Scryfall).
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
  const hand = (n, type, mc, cmc, pw, tg) => { w.__h = ev('newCard')({n, type, o:'', mc, cmc, pw, tg, img:null}); ev('BOT.hand.push(window.__h)'); return w.__h; };

  // Ghalta: alle Kreaturen aus der Hand ins Spiel
  reset(); hand('Bär', 'Creature — Bear', '{1}{G}', 2, 2, 2); hand('Riese', 'Creature — Giant', '{4}{G}', 5, 5, 5); hand('Schock', 'Instant', '{R}', 1); kr('Ghalta, Stampede Tyrant', 12, 12); W('botEtb(window.__k)');
  check(ev('BOT.bf.some(c => c.n === "Bär") && BOT.bf.some(c => c.n === "Riese") && BOT.hand.length === 1'), 'Ghalta: beide Kreaturen aus der Hand im Spiel, Spontanzauber bleibt');

  // Farmer Cotton mit X = 3
  reset(); const fc = kr('Farmer Cotton', 1, 1); fc.lastX = 3; W('botEtb(window.__k)');
  check(ev('BOT.bf.filter(c => c.tok && /Halfling/.test(c.n + c.type)).length') === 3 && ev('BOT.bf.filter(c => /Food/.test(c.n + c.type)).length') === 3, `Farmer Cotton: 3 Halflinge, 3 Food (${ev('BOT.bf.map(c => c.n).join(", ")')})`);

  // Korvold: opfert beim Eintritt das Treasure, zieht und wird grösser
  reset(); lands(5); ev('botTokens("Treasure", 1)'); const kv = kr('Korvold, Fae-Cursed King', 4, 4); ev('BOT.library = Array(10).fill(0).map((_, i) => newCard({n:"Lib" + i, type:"Basic Land — Forest", o:"", img:null}))');
  W('botEtb(window.__k)'); check(!ev('BOT.bf.some(c => /Treasure/.test(c.n))') && kv.c === 1 && ev('BOT.hand.length') === 1 && ev('BOT.bf.filter(isLand).length') === 5, `Korvold: Treasure geopfert, +1/+1, zieht (${kv.c}, Hand ${ev('BOT.hand.length')})`);
  // ohne Token: ein Land bei 5+ Ländern
  reset(); lands(6); kr('Korvold, Fae-Cursed King', 4, 4); W('botEtb(window.__k)'); check(ev('BOT.bf.filter(isLand).length') === 5 && ev('BOT.bf.includes(window.__k)'), 'Korvold ohne Token: opfert ein Land, nicht sich selbst');
  // Angriff
  reset(); lands(6); ev('botTokens("Treasure", 1)'); const ka = kr('Korvold, Fae-Cursed King', 4, 4); ka.sick = false; w.__a = [ka]; W('botAtkTriggers(window.__a)');
  check(!ev('BOT.bf.some(c => /Treasure/.test(c.n))') && ka.c === 1, 'Korvold greift an: opfert das Treasure');

  // Sackville-Bagginses: opfert ein Treasure, zieht, neues Treasure; ohne Futter nichts
  reset(); ev('botTokens("Treasure", 1)'); ev('BOT.library = Array(10).fill(0).map((_, i) => newCard({n:"Lib" + i, type:"Basic Land — Forest", o:"", img:null}))'); kr('The Sackville-Bagginses', 1, 2); W('botEtb(window.__k)');
  check(ev('BOT.hand.length') === 1 && ev('BOT.bf.filter(c => /Treasure/.test(c.n)).length') === 1, 'Sackville-Bagginses: Treasure geopfert, zieht, neues Treasure');
  reset(); ev('BOT.library = Array(10).fill(0).map((_, i) => newCard({n:"Lib" + i, type:"Basic Land — Forest", o:"", img:null}))'); w.__b = ev('newCard')({n:'Drache', type:'Creature — Dragon', o:'Flying', mc:'{4}{R}{R}', cmc:6, pw:6, tg:6, img:null}); ev('BOT.bf.push(window.__b)'); kr('The Sackville-Bagginses', 1, 2); W('botEtb(window.__k)');
  check(ev('BOT.hand.length') === 0 && ev('BOT.bf.includes(window.__b)'), 'Sackville-Bagginses: opfert keinen Drachen');

  // Goblin Engineer: Artefakt mit Manawert ≤ 3 in den Friedhof
  reset(); ev('BOT.library = [newCard({n:"Gross", type:"Artifact", o:"", mc:"{7}", cmc:7, img:null}), newCard({n:"Klein", type:"Artifact", o:"Flying", mc:"{3}", cmc:3, img:null}), newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null})]');
  kr('Goblin Engineer', 1, 2); W('botEtb(window.__k)'); check(ev('BOT.gy.map(c => c.n).join()') === 'Klein' && ev('BOT.library.length') === 2, `Goblin Engineer: «Klein» (Manawert 3) im Friedhof (${ev('BOT.gy.map(c => c.n).join()')})`);

  // Ugin's Labyrinth: prägt ein farbloses 10er, gibt dann {C}{C}; zurück, sobald bezahlbar
  reset(); lands(2); w.__u = ev('newCard')({...OD["Ugin's Labyrinth"], img:null}); ev('BOT.hand.push(window.__u)'); const em = hand('Ulamog', 'Legendary Creature — Eldrazi', '{10}', 10, 10, 10); ev('BOT.landPlayed = false');
  W('botPlayLand()'); const lab = ev('BOT.bf.find(c => c.n === "Ugin\'s Labyrinth")');
  check(lab && lab.impL === em.u && ev('BOT.ex.includes(window.__h)'), 'Ugin\'s Labyrinth: prägt Ulamog');
  w.__lab = lab; check(W('botManaN(window.__lab)') === 2, 'Ugin\'s Labyrinth gibt {C}{C}');
  W('botLabyBack()'); check(!lab.tap && ev('BOT.ex.includes(window.__h)'), 'mit 2 anderen Ländern noch nicht zurück');
  lands(8); W('botLabyBack()'); check(lab.tap && ev('BOT.hand.includes(window.__h)') && !lab.impL, 'mit 10 anderen Ländern: Ulamog zurück auf die Hand');

  // Goblin Bushwhacker: nur mit Kicker Eile und +1/+0
  reset(); const gb0 = kr('Goblin Bushwhacker', 1, 1); W('botEtb(window.__k)'); w.__g = gb0; check(!W('botHaste(window.__g)'), 'Bushwhacker ohne Kicker: keine Eile');
  reset(); w.__b = ev('newCard')({n:'Grizzly', type:'Creature — Bear', o:'', mc:'{1}{G}', cmc:2, pw:2, tg:2, img:null}); ev('BOT.bf.push(window.__b)'); const bear = w.__b; const gb = kr('Goblin Bushwhacker', 1, 1); gb._kick = true; W('botEtb(window.__k)'); w.__g = bear;
  check(W('botHaste(window.__g)') && W('power(window.__g)') === 3, `Bushwhacker mit Kicker: Eile und +1/+0 (${W('power(window.__g)')})`);

  // Incarnations: mit {U}{U} ausgegeben zieht Wistfulness, mit {G}{G} verbannt sie mein Artefakt
  reset(); mine('Sol Ring', 'Artifact', '{T}: Add {C}{C}.', '{1}', 1); for(let i = 0; i < 5; i++){ w.__l = ev('newCard')({n:'Insel' + i, type:'Basic Land — Island', o:'', img:null}); ev('BOT.bf.push(window.__l)'); }
  ev('BOT.library = Array(10).fill(0).map((_, i) => newCard({n:"Lib" + i, type:"Basic Land — Forest", o:"", img:null}))'); ev('BOT.hand.push(newCard({n:"Alt", type:"Sorcery", o:"", mc:"{9}", cmc:9, img:null}))');
  const wi = realHand('Wistfulness'); castIt(wi); await wait(30);
  check(JSON.stringify(wi._spent) === '{"U":5}', `ausgegeben: ${JSON.stringify(wi._spent)}`);
  check(ev('S.bf.some(c => c.n === "Sol Ring")') && ev('BOT.hand.length') === 2 && ev('BOT.gy.length') === 1, 'nur Blau: Sol Ring bleibt, zieht zwei und wirft ab');
  reset(); mine('Sol Ring', 'Artifact', '{T}: Add {C}{C}.', '{1}', 1); for(let i = 0; i < 3; i++){ w.__l = ev('newCard')({n:'Wald' + i, type:'Basic Land — Forest', o:'', img:null}); ev('BOT.bf.push(window.__l)'); }
  for(let i = 0; i < 2; i++){ w.__l = ev('newCard')({n:'Insel' + i, type:'Basic Land — Island', o:'', img:null}); ev('BOT.bf.push(window.__l)'); }
  ev('BOT.library = Array(10).fill(0).map((_, i) => newCard({n:"Lib" + i, type:"Basic Land — Forest", o:"", img:null}))');
  const wi2 = realHand('Wistfulness'); castIt(wi2); await wait(50);
  check(!ev('S.bf.some(c => c.n === "Sol Ring")') && ev('BOT.hand.length') >= 1, `Grün und Blau: Sol Ring weg, zieht auch (${JSON.stringify(wi2._spent)})`);

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
