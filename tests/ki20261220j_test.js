// KI verbessern (20.12.2026, Paket 13): Summoner's Pact (bezahlt im nächsten Versorgungssegment), Meltdown (X nach Wert), Together as One (Converge); Paket 14: Sunburst, Engineered Explosives, Relic of Progenitus. Kartentext aus oracle_decks.json (Scryfall).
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
  // Summoner's Pact
  reset(); for(let i = 0; i < 3; i++) land('Wald' + i, 'Basic Land — Forest'); land('Insel', 'Basic Land — Island'); land('Insel2', 'Basic Land — Island');
  ev('BOT.library = [newCard({n:"Titan", type:"Creature — Giant", o:"Trample", mc:"{4}{G}{G}", cmc:6, pw:6, tg:6, img:null}), newCard({n:"Lib", type:"Basic Land — Forest", o:"", img:null})]'); realHand("Summoner's Pact");
  W('botSummonerPact()'); check(ev('BOT.hand.some(c => c.n === "Titan")') && ev('BOT.pacts.length') === 1, "Summoner's Pact: Titan auf die Hand, Pakt offen");
  W('botPactPay()'); check(ev('BOT.pacts.length') === 1, 'im selben Zug noch nicht bezahlt');
  ev('TURN.n = 31'); W('botPactPay()'); check(ev('BOT.pacts.length') === 0 && ev('BOT.bf.filter(c => isLand(c) && c.tap).length') === 4 && ev('BOT.life') > 0, 'nächster Zug: {2}{G}{G} bezahlt');
  reset(); land('Wald', 'Basic Land — Forest'); land('Insel', 'Basic Land — Island'); land('Insel2', 'Basic Land — Island'); land('Insel3', 'Basic Land — Island'); land('Insel4', 'Basic Land — Island');
  ev('BOT.library = [newCard({n:"Titan", type:"Creature — Giant", o:"", mc:"{4}{G}{G}", cmc:6, pw:6, tg:6, img:null})]'); realHand("Summoner's Pact"); W('botSummonerPact()');
  check(ev('BOT.hand.some(c => c.n === "Summoner\'s Pact")'), 'nur eine grüne Quelle: kein Pakt');
  reset(); ev('BOT.pacts = [{cost:"{2}{G}{G}", n:"Summoner\'s Pact", key:"alt"}]'); W('botPactPay()'); check(ev('BOT.life') <= 0, 'nicht bezahlbar: die KI verliert');
  // Meltdown: X = 1 trifft meine zwei Manasteine, nicht das eigene 3er-Artefakt
  reset(); for(let i = 0; i < 3; i++) land('Berg' + i, 'Basic Land — Mountain'); mine('Sol Ring', 'Artifact', '{T}: Add {C}{C}.', '{1}', 1); mine('Mox', 'Artifact', '{T}: Add {U}.', '{0}', 0); mine('Rhystic Ring', 'Artifact', '{T}: Draw a card.', '{2}', 2);
  w.__x = ev('newCard')({n:'Eigenes', type:'Artifact', o:'{T}: Add {R}.', mc:'{3}', cmc:3, img:null}); ev('BOT.bf.push(window.__x)'); realHand('Meltdown'); W('botMeltdown(0)');
  check(ev('S.gy.length') === 3 && ev('BOT.bf.includes(window.__x)'), `Meltdown: meine drei Artefakte, eigenes bleibt (X = ${ev('BOT.gy.find(c => c.n === "Meltdown") ? BOT.gy.find(c => c.n === "Meltdown").lastX : "-"')})`);
  // Together as One mit vier Farben
  reset(); ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest', 'Forest'].forEach(t => land(t, 'Basic Land — ' + t)); ev('BOT.library = Array(10).fill(0).map((_, i) => newCard({n:"Lib" + i, type:"Basic Land — Forest", o:"", img:null}))'); realHand('Together as One'); W('botTogether(0)');
  check(ev('BOT.hand.length') === 5 && ev('BOT.life') === 25 && ev('S.life') === 15, `Together as One: X = 5 (Hand ${ev('BOT.hand.length')}, Leben ${ev('BOT.life')}, ich ${ev('S.life')})`);
  // Engineered Explosives mit zwei Farben → zwei Ladungsmarken; zerstört meine zwei 2er
  reset(); land('Wald', 'Basic Land — Forest'); land('Insel', 'Basic Land — Island'); const ee = realHand('Engineered Explosives'); ee._xWant = 2; W('castFromHand(window.__h, castPlan(window.__h))'); delete ee._xWant;
  check(ee.c === 2 && ee.cn === 'charge', `Sunburst: ${ee.c} Ladungsmarken`);
  mine('Talisman', 'Artifact', '{T}: Add {C}.', '{2}', 2); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Elfe', 'Creature — Elf', '', '{G}', 1, 1, 1); land('Berg', 'Basic Land — Mountain'); land('Berg2', 'Basic Land — Mountain');
  W('botActExtra(0)'); check(ev('S.gy.length') === 2 && ev('S.bf.some(c => c.n === "Elfe")') && !ev('BOT.bf.includes(window.__h)'), 'Engineered Explosives: Talisman und Bär zerstört, Elfe bleibt');
  // Relic of Progenitus gegen meinen Friedhof voller Flashback
  reset(); land('Wald', 'Basic Land — Forest'); ev('BOT.library = Array(5).fill(0).map((_, i) => newCard({n:"Lib" + i, type:"Basic Land — Forest", o:"", img:null}))'); w.__r = ev('newCard')({...OD['Relic of Progenitus'], img:null}); ev('BOT.bf.push(window.__r)');
  ev('S.gy.push(newCard({n:"F1", type:"Sorcery", o:"Flashback {2}", img:null}), newCard({n:"Drache", type:"Creature — Dragon", o:"", mc:"{6}", cmc:6, pw:6, tg:6, img:null}))'); W('botActExtra(0)');
  check(ev('S.gy.length') === 0 && ev('S.ex.length') === 2 && ev('BOT.hand.length') === 1, 'Relic: alle Friedhöfe ins Exil, zieht 1');
  reset(); land('Wald', 'Basic Land — Forest'); w.__r = ev('newCard')({...OD['Relic of Progenitus'], img:null}); ev('BOT.bf.push(window.__r)'); ev('S.gy.push(newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null}))'); W('botActExtra(0)');
  check(ev('BOT.bf.includes(window.__r)'), 'Relic bleibt bei wertlosem Friedhof');
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
