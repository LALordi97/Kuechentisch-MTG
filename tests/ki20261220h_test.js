// KI verbessern (20.12.2026, Paket 11): Niv-Mizzet, Visionary, Moseo, Enlightened Confidant, Astelli Reclaimer, Artful Dodge, Call Damage Control. Kartentext aus oracle_decks.json (Scryfall).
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
  const kr = (n, pw = 2, tg = 2) => { w.__k = ev('newCard')({...OD[n], img:null, pw, tg}); ev('BOT.bf.push(window.__k)'); return w.__k; };
  const lib = () => ev('BOT.library = Array(20).fill(0).map((_, i) => newCard({n:"Lib" + i, type:"Basic Land — Forest", o:"", img:null}))');
  // Niv-Mizzet: 3 Schaden durch eine KI-Quelle → zieht 3
  reset(); lib(); const nv = kr('Niv-Mizzet, Visionary', 5, 5); W('botHurt(me.id, 3, window.__k)'); check(ev('BOT.hand.length') === 3 && ev('S.life') === 17, `Niv-Mizzet: zieht 3 (${ev('BOT.hand.length')})`);
  W('botHurt(me.id, 2, window.__k, true)'); check(ev('BOT.hand.length') === 3, 'Lebensverlust zählt nicht');
  // Moseo: 3 Leben erhalten → Kreatur mit Manawert ≤ 3 zurück
  reset(); kr("Moseo, Vein's New Dean", 2, 1); ev('BOT.gy.push(newCard({n:"Drei", type:"Creature — Elf", o:"", mc:"{2}{G}", cmc:3, pw:3, tg:3, img:null}), newCard({n:"Fünf", type:"Creature — Giant", o:"", mc:"{5}", cmc:5, pw:5, tg:5, img:null}))');
  W('botLifeT()'); ev('BOT.life += 3'); W('botLifeT()'); W('botTrig("end", {})'); await wait(30);
  check(ev('BOT.bf.some(c => c.n === "Drei")') && ev('BOT.gy.some(c => c.n === "Fünf")'), 'Moseo: Kreatur mit Manawert 3 kommt zurück');
  // Enlightened Confidant: 2 Leben erhalten, oben ein Zauber mit Manawert 2 → auf die Hand
  reset(); kr('Enlightened Confidant', 2, 1); ev('BOT.library = [newCard({n:"Zwei", type:"Instant", o:"", mc:"{1}{W}", cmc:2, img:null}), newCard({n:"X", type:"Instant", o:"", img:null})]');
  W('botLifeT()'); ev('BOT.life += 2'); W('botLifeT()'); W('botTrig("end", {})'); check(ev('BOT.hand.map(c => c.n).join()') === 'Zwei', 'Enlightened Confidant: Zwei auf die Hand');
  // Astelli Reclaimer: 5 Mana ausgegeben → Artefakt mit Manawert 4 zurück
  reset(); ev('BOT.gy.push(newCard({n:"Ring", type:"Artifact", o:"", mc:"{4}", cmc:4, img:null}), newCard({n:"Riese", type:"Creature — Giant", o:"", mc:"{3}", cmc:3, pw:3, tg:3, img:null}))'); const ar = kr('Astelli Reclaimer', 4, 4); ar._spent = {W:2, C:3}; W('botEtb(window.__k)');
  check(ev('BOT.bf.some(c => c.n === "Ring")'), 'Astelli Reclaimer: Ring zurück ins Spiel');
  // Artful Dodge: tödlicher Angreifer wird unblockbar
  reset(); lands(1); ev('S.life = 4'); w.__a = ev('newCard')({n:'Riese', type:'Creature — Giant', o:'', mc:'{4}', cmc:4, pw:5, tg:5, img:null}); w.__a.sick = false; ev('BOT.bf.push(window.__a)'); mine('Mauer', 'Creature — Wall', 'Defender', '{1}', 1, 0, 6);
  for(let i = 0; i < 1; i++){ w.__l = ev('newCard')({n:'Insel', type:'Basic Land — Island', o:'', img:null}); ev('BOT.bf.push(window.__l)'); } realHand('Artful Dodge'); W('botPreAttack()');
  check(w.__a.ubAll === ev('turnKey()') && ev('BOT.gy.some(c => c.n === "Artful Dodge")'), 'Artful Dodge: Riese unblockbar');
  reset(); lands(2); ev('BOT.bf.forEach(c => { if(isLand(c)) c.type = "Basic Land — Forest"; })'); ev('BOT.gy.push(newCard({n:"Drache", type:"Creature — Dragon", o:"Flying", mc:"{4}{G}", cmc:5, pw:5, tg:5, img:null}), newCard({n:"Ring", type:"Artifact", o:"{T}: Add {C}{C}.", mc:"{3}", cmc:3, img:null}), newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null}))');
  realHand('Call Damage Control'); W('botRegrowTwo(0)'); check(ev('BOT.hand.some(c => c.n === "Drache")') && ev('BOT.hand.length') === 2 && ev('BOT.gy.some(c => c.n === "Call Damage Control")'), `Call Damage Control: zwei Karten zurück (${ev('BOT.hand.map(c => c.n).join()')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
