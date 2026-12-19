// KI verbessern (19.12.2026, Paket 4): Initiative der KI – Undercity (Avenging Hunter, Kampfschaden, Versorgung); Nykthos und Three Tree City der KI. Kartentext aus oracle_decks.json (Scryfall).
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
  const kiCre = (n, pw, tg) => { w.__b = ev('newCard')({n, type:'Creature — Giant', o:'', mc:'{4}{B}', cmc:5, pw, tg, img:null}); ev('BOT.bf.push(window.__b); botChanged()'); return w.__b; };
  const libSet = () => ev('BOT.library = [newCard({n:"Forest", type:"Basic Land — Forest", o:"", img:null}), ...Array(12).fill(0).map((_, i) => newCard({n:"Stein" + i, type:"Artifact", o:"", mc:"{1}", cmc:1, img:null})), newCard({n:"Grosser Wurm", type:"Creature — Wurm", o:"", mc:"{6}{G}", cmc:7, pw:7, tg:7, img:null})]');

  // 1: Avenging Hunter übernimmt die Initiative und betritt die Undercity
  reset(); libSet(); ev('S.initiative = true; BOT.initiative = false; BOT.undercity = null'); w.__h = ev('newCard')({...OD['Avenging Hunter'], img:null, pw:2, tg:4}); ev('BOT.bf.push(window.__h)'); W('botEtb(window.__h)');
  check(ev('BOT.initiative === true && !S.initiative'), 'KI übernimmt die Initiative, ich verliere sie');
  check(ev('BOT.undercity') === 'Secret Entrance' && ev('BOT.hand.some(c => c.n === "Forest")'), 'Secret Entrance: Wald auf die Hand');

  // 2: weitere Räume
  W('botVenture("Test")'); check(ev('BOT.undercity') === 'Forge' && (w.__h.c || 0) === 2, `Forge: zwei Marken auf Avenging Hunter (${ev('BOT.undercity')} ${w.__h.c})`);
  W('botVenture("Test")'); check(ev('BOT.undercity') === 'Trap!' && ev('S.life') === 15, 'Trap!: ich verliere 5 Leben');
  const h0 = ev('BOT.hand.length'); W('botVenture("Test")'); check(ev('BOT.undercity') === 'Archives' && ev('BOT.hand.length') === h0 + 1, 'Archives: zieht eine Karte');
  ev('BOT.library = [newCard({n:"Grosser Wurm", type:"Creature — Wurm", o:"", mc:"{6}{G}", cmc:7, pw:7, tg:7, img:null}), ...Array(12).fill(0).map((_, i) => newCard({n:"Stein" + i, type:"Artifact", o:"", mc:"{1}", cmc:1, img:null}))]');
  W('botVenture("Test")'); const wurm = ev('BOT.bf.find(c => c.n === "Grosser Wurm")'); check(!!wurm && wurm.c === 3 && !ev('BOT.undercity') && ev('BOT.dungeonDone'), 'Throne of the Dead Three: Wurm mit drei Marken, Undercity abgeschlossen');

  // 3: ohne Kreatur Lost Well statt Forge; Stash, Catacombs
  reset(); libSet(); ev('BOT.undercity = "Secret Entrance"'); W('botVenture("Test")'); check(ev('BOT.undercity') === 'Lost Well', 'ohne Kreatur: Lost Well');
  W('botVenture("Test")'); check(ev('BOT.undercity') === 'Stash' && ev('BOT.bf.some(c => /Treasure/.test(c.n + c.type))'), 'Stash: Treasure');
  W('botVenture("Test")'); check(ev('BOT.undercity') === 'Catacombs' && ev('BOT.bf.some(c => /Skeleton/.test(c.n + c.type) && power(c) === 4)'), 'Catacombs: 4/1 Skelett');

  // 4: Kampfschaden an mich bringt der KI die Initiative
  reset(); libSet(); ev('S.initiative = true; BOT.initiative = false; BOT.undercity = null'); ev('abilEvent({kind:"combatDamageToYou", much:3, pid:"bot"})'); await wait(100);
  check(ev('BOT.initiative === true && !S.initiative') && ev('BOT.undercity') === 'Secret Entrance', 'Kampfschaden: KI übernimmt die Initiative und betritt die Undercity');

  // 5: Nykthos
  const land = n => { w.__l = ev('newCard')({...OD[n], img:null}); ev('BOT.bf.push(window.__l)'); return w.__l; };
  const cre = (n, mc, type = 'Creature — Elf') => { w.__b = ev('newCard')({n, type, o:'', mc, cmc:3, pw:2, tg:2, img:null}); ev('BOT.bf.push(window.__b)'); return w.__b; };
  reset(); const nyx = land('Nykthos, Shrine to Nyx'); lands(2, 'Basic Land — Forest'); cre('Elf A', '{G}{G}{G}'); cre('Elf B', '{1}{G}{G}');
  check(W('manaUnits().length') === 5 && W('manaUnits().filter(u => u.c.n === "Nykthos, Shrine to Nyx").length') === 5, `Nykthos: Hingabe 5 an Grün (${W('manaUnits().length')})`);
  const big = ev('newCard')({n:'Wurm', type:'Creature — Wurm', o:'', mc:'{3}{G}{G}', cmc:5, pw:5, tg:5, img:null}); w.__c = big; ev('BOT.hand.push(window.__c)');
  w.__p = W('castPlan(window.__c)'); check(!!w.__p, 'Wurm (5) mit Nykthos bezahlbar'); W('castFromHand(window.__c, window.__p)'); check(ev('BOT.bf.filter(c => isLand(c)).every(c => c.tap)'), 'Nykthos und beide Wälder getappt');
  reset(); land('Nykthos, Shrine to Nyx'); lands(2, 'Basic Land — Forest'); cre('Elf A', '{G}'); check(W('manaUnits().length') === 3, 'wenig Hingabe: Nykthos gibt nur {C}');
  // 6: Three Tree City
  reset(); const ttc = land('Three Tree City'); ttc.chosen = 'Elf'; lands(2, 'Basic Land — Forest'); for(let i = 0; i < 5; i++) cre('Elf' + i, '{G}');
  check(W('manaUnits().filter(u => u.c.n === "Three Tree City").length') === 5 && W('manaUnits().length') === 5, 'Three Tree City: fünf Elfen, fünf Mana');

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
